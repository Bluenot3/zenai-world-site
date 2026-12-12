import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

async function evaluate(path, globals = {}, transform = source => source) {
  const source = transform(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const context = vm.createContext({ exports: {}, ...globals });
  vm.runInContext(code, context);
  return context.exports;
}

async function loaderFixture(appendFails = false) {
  const scripts = [], timers = new Map();
  let api, id = 0;
  const exports = await evaluate("lib/browser-module-loader.ts", {
    Error,
    document: {
      createElement: () => ({ remove() { this.removed = true; } }),
      head: { appendChild(script) { scripts.push(script); if (appendFails) throw new Error("blocked"); } },
    },
    setTimeout: callback => { timers.set(++id, callback); return id; },
    clearTimeout: key => timers.delete(key),
  });
  return { scripts, timers, setApi: value => { api = value; }, load: exports.createBrowserModuleLoader("/foil/arsenal-motion-v3.js", () => api) };
}

test("concurrent animation mounts share one download and clear its timeout", async () => {
  const f = await loaderFixture();
  const first = f.load(), second = f.load();
  assert.equal(first, second);
  assert.equal(f.scripts.length, 1);
  const api = { mountScene() {} }; f.setApi(api);
  f.scripts[0].onload();
  assert.equal(await first, api); assert.equal(await second, api);
  assert.equal(f.timers.size, 0);
  assert.equal(await f.load(), api); assert.equal(f.scripts.length, 1);
});

test("failed animation downloads permit a clean retry", async () => {
  const f = await loaderFixture();
  const rejected = assert.rejects(f.load(), /could not load/);
  f.scripts[0].onerror(); await rejected;
  assert.equal(f.timers.size, 0); assert.ok(f.scripts[0].removed);
  const retry = f.load(); const api = {}; f.setApi(api);
  f.scripts[1].onload(); assert.equal(await retry, api);
});

test("stalled animation downloads settle and late events cannot corrupt a retry", async () => {
  const f = await loaderFixture();
  const rejected = assert.rejects(f.load(), /timed out/);
  const lateLoad = f.scripts[0].onload;
  [...f.timers.values()][0](); await rejected;
  const retry = f.load(); lateLoad();
  assert.equal(f.load(), retry); assert.ok(f.scripts[0].removed);
  f.setApi({}); f.scripts[1].onload(); await retry;
  assert.equal(f.timers.size, 0);
});

test("blocked script insertion does not leave timers or pending downloads", async () => {
  const f = await loaderFixture(true);
  await assert.rejects(f.load(), /blocked/);
  assert.equal(f.timers.size, 0);
  await assert.rejects(f.load(), /blocked/);
  assert.equal(f.scripts.length, 2);
});

test("modern and legacy media-query subscriptions clean up the same listener", async () => {
  const { subscribeMediaChange } = await evaluate("lib/browser-lifecycle.ts");
  const callback = () => {}, operations = [];
  const modern = subscribeMediaChange({ addEventListener: (name, fn) => operations.push([name, fn]), removeEventListener: (name, fn) => operations.push([name, fn]) }, callback);
  modern();
  const legacy = subscribeMediaChange({ addListener: fn => operations.push(["legacy", fn]), removeListener: fn => operations.push(["legacy", fn]) }, callback);
  legacy();
  assert.equal(operations.length, 4);
  assert.ok(operations.every(([, fn]) => fn === callback));
});

test("visibility observers deduplicate states and ignore callbacks after cleanup", async () => {
  let callback, disconnected = 0;
  const { observeVisibility } = await evaluate("lib/browser-lifecycle.ts", {
    IntersectionObserver: class { constructor(fn) { callback = fn; } observe() {} disconnect() { disconnected++; } },
  });
  const states = [], stop = observeVisibility({}, value => states.push(value), {}, true);
  callback([{ isIntersecting: false }]); callback([{ isIntersecting: false }]);
  callback([{ isIntersecting: true }]); callback([{ isIntersecting: false }]);
  stop(); callback([{ isIntersecting: true }]);
  assert.deepEqual(states, [false, true]); assert.ok(disconnected > 0);
});

test("missing viewport observation keeps artwork and controls available", async () => {
  const { observeVisibility } = await evaluate("lib/browser-lifecycle.ts");
  const states = [], stop = observeVisibility({}, value => states.push(value));
  assert.deepEqual(states, [true]); assert.doesNotThrow(stop);
});

test("certificate progress avoids repeated React state updates and pointer work is frame-batched", async () => {
  const slots = [], intervals = new Map(), frames = new Map(), listeners = new Map();
  let cursor = 0, scheduled = false, effects = [], now = 0, id = 0, writes = 0, tree;
  const hooks = {
    useState(initial) {
      const i = cursor++; if (!slots[i]) slots[i] = { value: initial };
      return [slots[i].value, value => {
        const next = typeof value === "function" ? value(slots[i].value) : value;
        if (!Object.is(next, slots[i].value)) { slots[i].value = next; scheduled = true; writes++; }
      }];
    },
    useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
    useEffect(callback, dependencies) {
      const i = cursor++, previous = slots[i];
      if (!previous || !dependencies || dependencies.some((value, n) => !Object.is(value, previous.dependencies[n]))) {
        slots[i] = { dependencies, cleanup: previous?.cleanup };
        effects.push(() => { slots[i].cleanup?.(); slots[i].cleanup = callback(); });
      }
    },
  };
  const element = () => ({ style: { setProperty(name, value) { this[name] = value; } }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }) });
  const attach = node => {
    if (!node || typeof node !== "object") return;
    if (node.props?.ref) {
      const target = element(); node.target = target;
      if (typeof node.props.ref === "function") node.props.ref(target); else node.props.ref.current = target;
    }
    const children = node.props?.children; (Array.isArray(children) ? children.flat(Infinity) : [children]).forEach(attach);
  };
  const lifecycle = await evaluate("lib/browser-lifecycle.ts", {
    IntersectionObserver: class { constructor(callback) { this.callback = callback; } observe() { this.callback([{ isIntersecting: true }]); } disconnect() {} },
  });
  const api = await evaluate("app/certificate-showcase.tsx", {
    require: name => name === "react" ? hooks : name.includes("jsx-runtime") ? { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) } : name.includes("browser-lifecycle") ? lifecycle : { default: new Proxy({}, { get: (_, key) => key }) },
    performance: { now: () => now },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    document: { hidden: false, addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) },
    window: { setInterval: fn => { intervals.set(++id, fn); return id; } }, clearInterval: key => intervals.delete(key),
    requestAnimationFrame: fn => { frames.set(++id, fn); return id; }, cancelAnimationFrame: key => frames.delete(key),
  });
  function render() {
    do {
      scheduled = false; cursor = 0; effects = []; tree = api.default(); attach(tree);
      effects.forEach(effect => effect());
    } while (scheduled);
  }
  render(); writes = 0;
  const tick = [...intervals.values()][0]; assert.equal(typeof tick, "function");
  for (let i = 0; i < 50; i++) { now += 100; tick(); }
  assert.equal(writes, 0);
  const bars = slots.find(slot => Array.isArray(slot?.current)).current;
  assert.equal(bars[0].style.transform, "scaleX(0.5)"); assert.equal(bars[1].style.transform, "scaleX(0)");
  for (let i = 0; i < 50; i++) { now += 100; tick(); }
  assert.equal(writes, 1); render();
  const find = (node, condition) => {
    if (!node || typeof node !== "object") return;
    if (condition(node)) return node;
    const children = node.props?.children;
    for (const child of Array.isArray(children) ? children.flat(Infinity) : [children]) { const match = find(child, condition); if (match) return match; }
  };
  const stage = find(tree, node => node.props?.onPointerMove), target = element();
  let measurements = 0; target.getBoundingClientRect = () => { measurements++; return { left: 0, top: 0, width: 200, height: 100 }; };
  for (let i = 0; i < 20; i++) stage.props.onPointerMove({ pointerType: "mouse", currentTarget: target, clientX: 100 + i, clientY: 40 });
  assert.equal(frames.size, 1); assert.equal(measurements, 0);
  const [key, frame] = [...frames.entries()][0]; frames.delete(key); frame();
  assert.equal(measurements, 1); assert.equal(target.style["--light-x"], "59.5%");
  stage.props.onPointerMove({ pointerType: "mouse", currentTarget: target, clientX: 150, clientY: 40 });
  stage.props.onPointerLeave({ currentTarget: target }); assert.equal(frames.size, 0);
  slots.forEach(slot => slot?.cleanup?.());
  assert.equal(intervals.size, 0); assert.equal(listeners.size, 0);
});

async function motionSurfaceFixture(desktop = true, slow = false) {
  const timers = new Map();
  let timerId = 0;
  const slots = [], observations = [], mounts = [], pending = [];
  let cursor = 0, scheduled = false, effects = [];
  const hooks = {
    useState(initial) {
      const i = cursor++; slots[i] ??= { value: initial };
      return [slots[i].value, value => {
        const next = typeof value === "function" ? value(slots[i].value) : value;
        if (!Object.is(next, slots[i].value)) { slots[i].value = next; scheduled = true; }
      }];
    },
    useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial }; },
    useEffect(callback, dependencies) {
      const i = cursor++, previous = slots[i];
      if (!previous || dependencies.some((value, n) => !Object.is(value, previous.dependencies[n]))) {
        slots[i] = { dependencies, cleanup: previous?.cleanup };
        effects.push(() => { slots[i].cleanup?.(); slots[i].cleanup = callback(); });
      }
    },
  };
  const module = { mountScene(_host, _surface, options) {
    const view = { destroyed: false, active: false, ...options }; mounts.push(view);
    if (!slow || mounts.length > 1) options.onLive();
    return { setActive(value) { view.active = value; }, destroy() { view.destroyed = true; } };
  } };
  const api = await evaluate("app/arsenal-motion-theater.tsx", {
    setTimeout(fn) { timers.set(++timerId, fn); return timerId; },
    clearTimeout(id) { timers.delete(id); },
    matchMedia: () => ({ matches: desktop, addEventListener() {}, removeEventListener() {} }),
    require: name => name === "react" ? hooks : name.includes("jsx-runtime") ? {
      jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }),
    } : name.includes("browser-lifecycle") ? {
      subscribeMediaChange: () => () => {},
      observeVisibility(_target, callback, options) {
        const observation = { callback, options, stopped: false }; observations.push(observation);
        return () => { observation.stopped = true; };
      },
    } : name.includes("browser-module-loader") ? {
      createBrowserModuleLoader: () => () => new Promise(resolve => pending.push(() => resolve(module))),
    } : { default: new Proxy({}, { get: (_target, key) => key }) },
  }, source => source.replace("function MotionSurface(", "export function MotionSurface("));
  let props = { scene: { id: "globe", name: "World", detail: "Study", aspect: "1.6" }, running: true, reduced: false };
  function attach(node) {
    if (!node || typeof node !== "object") return;
    if (node.props?.ref && !node.props.ref.current) node.props.ref.current = { dataset: {} };
    const children = node.props?.children;
    (Array.isArray(children) ? children.flat(Infinity) : [children]).forEach(attach);
  }
  function render(changes = {}) {
    props = { ...props, ...changes };
    do {
      scheduled = false; cursor = 0; effects = [];
      attach(api.MotionSurface(props)); effects.forEach(effect => effect());
    } while (scheduled);
  }
  render();
  return {
    render, mounts, pending, timers,
    expire() { [...timers.values()].forEach(fn => fn()); render(); },
    near(value) { observations[0].callback(value); render(); },
    visible(value) { observations[1].callback(value); render(); },
    async loaded() { pending.splice(0).forEach(resolve => resolve()); await Promise.resolve(); render(); },
    cleanup() { slots.forEach(slot => slot?.cleanup?.()); },
  };
}

test("animation surfaces release resources when scrolling away, expanding, or hiding the page", async () => {
  const f = await motionSurfaceFixture();
  assert.equal(f.pending.length, 0, "offscreen artwork must not load the renderer");
  f.near(true); f.visible(true); await f.loaded();
  assert.equal(f.mounts.filter(view => !view.destroyed).length, 1);
  f.render({ suspended: true });
  assert.equal(f.mounts.filter(view => !view.destroyed).length, 0, "inline renderer must be released for the expanded view");
  f.render({ suspended: false }); await f.loaded();
  f.render({ enabled: false });
  assert.equal(f.mounts.filter(view => !view.destroyed).length, 0, "hidden page must release its backing view");
  f.render({ enabled: true }); await f.loaded();
  f.render({ running: false });
  assert.equal(f.mounts.at(-1).active, false, "pause must stop the current view");
  for (let i = 0; i < 12; i++) {
    f.near(false); assert.equal(f.mounts.filter(view => !view.destroyed).length, 0);
    f.near(true); await f.loaded(); assert.equal(f.mounts.filter(view => !view.destroyed).length, 1);
  }
  f.cleanup(); assert.ok(f.mounts.every(view => view.destroyed));
});

test("a stalled first frame falls back once and ignores late callbacks, even while paused", async () => {
  const f = await motionSurfaceFixture(true, true);
  f.render({ running: false });
  f.near(true); f.visible(true); await f.loaded();
  const foil = f.mounts[0];
  assert.equal(foil.active, true, "a paused selection may paint its first frame");
  f.expire();
  assert.equal(foil.destroyed, true);
  assert.equal(f.pending.length, 1);
  foil.onLive(); foil.onFail();
  await f.loaded();
  assert.equal(f.mounts.length, 2);
  assert.equal(f.mounts[1].active, false);
  assert.equal(f.timers.size, 0);
  f.render({ running: true });
  assert.equal(f.mounts[1].active, true);
  f.cleanup();
  assert.ok(f.mounts.every(view => view.destroyed));
});

test("renderer download deadlines release both attempts and leave the scene still intact", async () => {
  const f = await motionSurfaceFixture();
  f.near(true); f.visible(true);
  f.expire(); f.expire();
  assert.equal(f.pending.length, 2);
  await f.loaded();
  assert.equal(f.mounts.length, 0);
  assert.equal(f.timers.size, 0);
  f.near(false); f.near(true); await f.loaded();
  assert.equal(f.mounts.length, 1, "a later visit can render again");
  f.cleanup();
  for (const name of ["globe", "vault", "network", "usmap", "seal"]) {
    const art = await readFile(new URL(`../public/foil/stills/${name}.webp`, import.meta.url));
    assert.equal(art.toString("ascii", 8, 12), "WEBP");
  }
});

test("the certificate is HTML artwork and never mounts a canvas view, including late downloads", async () => {
  const f = await motionSurfaceFixture();
  f.near(true); f.visible(true);
  assert.equal(f.pending.length, 1, "the canvas scene requests the shared renderer");
  f.render({ scene: { id: "certificate", name: "Certificate", detail: "Study", aspect: "1.5" } });
  await f.loaded(); assert.equal(f.mounts.length, 0, "a stale download must not mount after switching to the certificate");
  assert.equal(f.pending.length, 0);
  f.render({ scene: { id: "network", name: "Fleet", detail: "Study", aspect: "1.6" } }); await f.loaded();
  assert.equal(f.mounts.length, 1, "Fleet renders through the universal canvas engine");
  assert.equal(f.mounts[0].scene, "network");
  f.cleanup(); assert.ok(f.mounts.every(view => view.destroyed));
});

test("touch browsers render the collection and release each view whenever it scrolls away", async () => {
  const f = await motionSurfaceFixture(false);
  for (let i = 0; i < 15; i++) {
    f.near(true); f.visible(true); await f.loaded();
    assert.equal(f.pending.length, 0);
    assert.equal(f.mounts.filter(view => !view.destroyed).length, 1, "phones and tablets must see the live artwork");
    f.visible(false); f.near(false);
    assert.equal(f.mounts.filter(view => !view.destroyed).length, 0, "scrolling away must release the canvas");
  }
  assert.equal(f.mounts.length, 15, "each visit mounts exactly one view");
  f.cleanup();
});

test("high-density mobile graphics stay within the bounded backing-store budget", async () => {
  const source = await readFile(new URL("../public/foil/arsenal-living-v5.js", import.meta.url), "utf8");
  const sizing = source.slice(source.indexOf("export function fitBackingStore"), source.indexOf("const views"))
    .replace("export function fitBackingStore", "function fitBackingStore");
  const context = vm.createContext({});
  vm.runInContext(`${sizing};this.fit = fitBackingStore;`, context);
  for (const compact of [true, false]) {
    for (const [cssW, cssH] of [[393, 380], [430, 410], [1600, 1800]]) {
      const fit = context.fit(cssW, cssH, 3, compact);
      assert.ok(fit.width * fit.height <= (compact ? 900_000 : 2_400_000) + 3_000);
      assert.ok(fit.width <= Math.round(cssW * (compact ? 2 : 2.25)));
      assert.equal(fit.width, Math.round(cssW * fit.ratio)); assert.equal(fit.height, Math.round(cssH * fit.ratio));
    }
  }
  assert.equal(context.fit(393, 380, 3, true).ratio, 2, "phone-sized cards stay sharp at 2x");
  assert.equal(context.fit(0, 0, 0, true).width, 1, "a collapsed host never allocates an empty canvas");
});
