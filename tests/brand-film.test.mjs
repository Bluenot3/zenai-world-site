import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("the original brand video is streamable and its full portrait frame fits the stage", async () => {
  const file = await readFile(new URL("public/films/zen-brand-film.mp4", root));
  assert.ok(file.length < 25 * 1024 * 1024);
  const atoms = [];
  for (let offset = 0; offset + 8 <= file.length;) {
    const size = file.readUInt32BE(offset);
    assert.ok(size >= 8);
    atoms.push(file.toString("ascii", offset + 4, offset + 8));
    offset += size;
  }
  assert.ok(atoms.indexOf("moov") >= 0 && atoms.indexOf("moov") < atoms.indexOf("mdat"));
  assert.ok((await stat(new URL("public/films/zen-brand-film-poster.webp", root))).size < 100_000);
  assert.match(await read("app/inline-loop.module.css"), /object-fit:contain/);
});

async function loopFixture({ reduced = false, wide = true, desktopOnly = false } = {}) {
  const media = {
    muted: true, paused: true, attempts: 0, rejectPlay: false,
    play() {
      this.attempts++;
      if (this.rejectPlay) return Promise.reject(Error("Autoplay blocked"));
      this.paused = false;
      return Promise.resolve();
    },
    pause() { this.paused = true; },
  };
  const document = { hidden: false, addEventListener: (_, fn) => document.change = fn, removeEventListener: () => { document.change = undefined; } };
  const queries = {};
  const slots = [];
  let cursor = 0;
  let observer, cleanup, tree;
  const of = (type, props) => ({ type, props });
  const context = vm.createContext({
    exports: {}, document, matchMedia: query => queries[query] ??= { matches: query.includes("reduced-motion") ? reduced : wide },
    IntersectionObserver: class {
      constructor(fn) { observer = this; this.output = fn; }
      observe() {}
      disconnect() { this.disconnected = true; }
    },
    require: name => name === "react" ? {
      useRef: value => { const i = cursor++; return slots[i] ??= { current: value === null ? media : value }; },
      useState: value => { const i = cursor++; slots[i] ??= { value }; return [slots[i].value, next => { slots[i].value = next; }]; },
      useEffect: effect => { cleanup ??= effect(); },
    } : name.includes("jsx-runtime") ? { jsx:of, jsxs:of } : name.includes("browser-lifecycle") ? {
      subscribeMediaChange: (query, fn) => { query.listener = fn; return () => { query.listener = undefined; }; },
    } : { default: {} },
  });
  vm.runInContext(ts.transpileModule(await read("app/inline-loop.tsx"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, context);
  const render = () => {
    cursor = 0;
    tree = context.exports.InlineLoop({ id:"film", sources:[{src:"/test.mp4",type:"video/mp4"}], poster:"/test.webp", width:512, height:910, label:"Test media", hasAudio:true, desktopOnly });
  };
  render();
  const find = (predicate, node) => {
    if (!node || typeof node !== "object") return;
    if (predicate(node)) return node;
    for (const child of [node.props?.children].flat(Infinity)) {
      const match = find(predicate, child);
      if (match) return match;
    }
  };
  return { media, document, render, find:predicate => find(predicate, tree), observer, queries, close:cleanup, expose: ratio => observer.output([{ isIntersecting:ratio > 0, intersectionRatio:ratio }]) };
}

test("inline playback waits for visibility, loops muted, and remutes upon leaving the viewport", async () => {
  const f = await loopFixture({wide:false});
  const node = f.find(n => n.type === "video");
  assert.equal(node.props.preload, "none");
  assert.equal(node.props.controls, undefined);
  assert.equal(node.props.muted, true);
  assert.equal(node.props.loop, true);
  assert.equal(node.props.playsInline, true);
  f.expose(.05);
  assert.equal(f.media.attempts, 0);
  f.expose(.45);
  assert.equal(f.media.paused, false);
  assert.equal(f.media.muted, true);
  const sound = f.find(n => n.props?.["aria-label"] === "Turn sound on");
  await sound.props.onClick();
  assert.equal(f.media.muted, false);
  f.expose(0);
  assert.equal(f.media.paused, true);
  assert.equal(f.media.muted, true);
  f.expose(.45);
  assert.equal(f.media.paused, false);
  assert.equal(f.media.muted, true);
  f.document.hidden = true;
  f.document.change();
  assert.equal(f.media.paused, true);
  f.close();
  assert.ok(f.observer.disconnected);
  assert.equal(f.document.change, undefined);
});

test("reduced motion, a manual pause, and a desktop-only source don't unexpectedly start", async () => {
  const reduced = await loopFixture({ reduced:true });
  reduced.expose(.5);
  assert.equal(reduced.media.attempts, 0);
  await reduced.find(n => n.props?.["aria-label"] === "Resume motion").props.onClick();
  assert.equal(reduced.media.paused, false);
  reduced.find(n => n.type === "video").props.onPlaying();
  reduced.render();
  await reduced.find(n => n.props?.["aria-label"] === "Pause motion").props.onClick();
  reduced.expose(0);
  reduced.expose(.5);
  assert.equal(reduced.media.paused, true);
  reduced.close();

  const phone = await loopFixture({ desktopOnly:true, wide:false });
  phone.expose(.9);
  assert.equal(phone.media.attempts, 0);
  phone.close();

  const denied = await loopFixture();
  denied.media.rejectPlay = true;
  denied.expose(.5);
  await denied.find(n => n.props?.["aria-label"] === "Turn sound on").props.onClick();
  assert.equal(denied.media.muted, true);
  denied.close();
});

test("the homepage puts the brand video inside the company overview without a film prompt", async () => {
  const {default:worker} = await import("../dist/server/index.js");
  const response = await worker.fetch(new Request("https://film-test.zenai.world/"), {ASSETS:{fetch:async()=>new Response("Not found",{status:404})}}, {waitUntil(){},passThroughOnException(){}});
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.ok(html.indexOf('id="zen-film"') < html.indexOf('id="what-zen-delivers"'));
  const stage = html.slice(html.indexOf('id="zen-film"'), html.indexOf('id="what-zen-delivers"'));
  assert.match(stage, /<video[^>]*preload="none"/);
  assert.match(stage, /zen-brand-film\.mp4/);
  assert.match(stage, /Turn sound on/);
  assert.doesNotMatch(stage, /play film|watch the zen film|open film/i);
  assert.doesNotMatch(html, /<link[^>]*rel="preload"[^>]*zen-brand-film/);
});
