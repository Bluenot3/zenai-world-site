import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { gzipSync, gunzipSync } from "node:zlib";
import vm from "node:vm";
import test from "node:test";
import ts from "typescript";

const { default: worker } = await import("../dist/server/index.js");
const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const origin = "https://preview.zenai.world";
const assetEnv = { ASSETS: { fetch: async request => {
  try {
    const bytes = await readFile(new URL(`../public${new URL(request.url).pathname}`, import.meta.url));
    return new Response(request.method === "HEAD" ? null : bytes, { headers: { "Content-Type": "application/octet-stream" } });
  } catch { return new Response("Not found", { status: 404 }); }
} } };
const render = (path, method = "GET") => worker.fetch(new Request(`${origin}${path}`, { method }), assetEnv, { waitUntil() {}, passThroughOnException() {} });
const scripts = html => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(m => !/type=["'](?:application|text\/plain|importmap)/.test(m[1]) && !/\bsrc=/.test(m[1]));

test("every public page delivers its used module styles, a skip target, and bounded CSS", async () => {
  for (const path of ["/business-solutions", "/about-zen", "/zen-ecosystem", "/compute-intelligence/recovery", "/compute-intelligence/infrastructure", "/compute-intelligence/method", "/", "/programs", "/contact", "/partners", "/zen-weekly", "/pioneer-outcomes", "/gallery", "/work", "/legacy-dossier", "/ai-literacy-constitution", "/start", "/privacy-policy", "/terms-and-conditions", "/refund-policy", "/accessibility-statement"]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.match(html, /href="#zen-main-content"/);
    assert.match(html, /id="zen-main-content"/);
    const hrefs = [...new Set([...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map(m => m[0].match(/href="([^"]+)"/)[1]))];
    let css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
    let bytes = Buffer.byteLength(css);
    for (const href of hrefs) {
      const text = await read(`dist/client${href}`);
      css += text; bytes += Buffer.byteLength(text);
    }
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const moduleClasses = [...new Set([...body.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => c.startsWith("_")))];
    assert.deepEqual(moduleClasses.filter(c => !css.includes(`.${c}`)), [], `Missing styles on ${path}`);
    assert.equal(hrefs.some(href => /\/business-[^/]+\.css$/.test(href)), path === "/business-solutions", "Directory styles should load only on the business route");
    // Freeze the approved homepage baseline including the recognition feature
    // and gold chain. Runtime-only stability changes must not add CSS bytes.
    assert.ok(bytes <= (path === "/" ? 352_594 : path === "/zen-weekly" ? 175_000 : 150_000), `${path} delivered ${bytes} CSS bytes`);
    if (path !== "/") assert.ok(!hrefs.some(h => /home-styles/.test(h)), `${path} requested homepage art`);
  }
});

test("homepage evidence and decorative objects do not compete with hero image preloads", async () => {
  const html = await (await render("/")).text();
  const preloads = [...html.matchAll(/<link[^>]*rel="preload"[^>]*>/g)].map(m => m[0]).join("\n");
  assert.doesNotMatch(preloads, /national-first|zen-ai-co-credential|zen-workflow|zen-flow-/);
  assert.match(preloads, /zen-treasury-seal/);
});

test("growth datasets retain their original bytes and initial compressed delivery falls by at least 70 percent", async () => {
  const integrity = JSON.parse(await read("tests/fixtures/growth-data-integrity.json"));
  const html = await read("public/pioneer-outcomes/growth-data.txt");
  const maps = await readFile(new URL(`../public${integrity.maps.path}`, import.meta.url));
  const points = await readFile(new URL(`../public${integrity.points.path}`, import.meta.url));
  for (const [bytes, expected] of [[maps, integrity.maps.sha256], [points, integrity.points.sha256]]) {
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected);
  }
  assert.equal(JSON.parse(maps).v, 8);
  const decoded = gunzipSync(points);
  const headerLength = decoded.readUInt32LE(0);
  const header = JSON.parse(decoded.subarray(4, 4 + headerLength));
  assert.ok(header.N > 200_000 && header.SN > 10_000);
  assert.ok(gzipSync(html).length + gzipSync(maps).length < integrity.originalDocumentGzipBytes * .3);
  assert.doesNotMatch(html, /id="explorerSrc"|\.srcdoc\s*=/);
  assert.match(html, /when: 'Fall 2026', what: '42 states · 12 countries', s: 42, c: 12/);
  assert.match(await read("public/pioneer-outcomes/growth-explorer.txt"), /label: 'Fall 2026', states: 42, countries: 12/);
});

test("growth documents and immutable datasets have correct methods, MIME types, and framing boundaries", async () => {
  const integrity = JSON.parse(await read("tests/fixtures/growth-data-integrity.json"));
  for (const path of ["/pioneer-outcomes/data", "/pioneer-outcomes/growth-explorer", integrity.maps.path, integrity.points.path]) {
    const response = await render(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("cache-control"), /maps-|points-/.test(path) ? /max-age=31536000, immutable/ : /max-age=0, must-revalidate/);
    assert.equal(response.headers.get("content-type"), path.endsWith(".json") ? "application/json; charset=utf-8" : path.endsWith(".bin") ? "application/octet-stream" : "text/html; charset=utf-8");
    assert.equal((await render(path, "POST")).status, 405);
    assert.equal((await (await render(path, "HEAD")).arrayBuffer()).byteLength, 0);
  }
  const explorer = await render("/pioneer-outcomes/growth-explorer");
  assert.equal(explorer.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(explorer.headers.get("x-robots-tag"), "noindex");
  assert.doesNotMatch((await render("/programs")).headers.get("content-security-policy"), /cdn\.jsdelivr\.net/);
  const missing = await render("/pioneer-outcomes/growth-points-0000000000000000.bin");
  assert.equal(missing.status, 404);
  assert.doesNotMatch(missing.headers.get("cache-control") ?? "", /immutable/);
});

test("all dashboard and explorer inline scripts parse after data extraction", async () => {
  for (const file of ["growth-data.txt", "growth-explorer.txt"]) {
    for (const [, attrs, body] of scripts(await read(`public/pioneer-outcomes/${file}`))) {
      const result = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: body, encoding: "utf8" });
      assert.equal(result.status, 0, `${file}: ${result.stderr}`);
      if (!/type=["']module/.test(attrs)) assert.doesNotThrow(() => new vm.Script(body));
    }
  }
});

test("a map download failure keeps content visible and offers a working retry", async () => {
  const html = await read("public/pioneer-outcomes/growth-data.txt");
  const code = scripts(html).at(-1)[2];
  const appended = [], revealed = [];
  const element = () => ({ style: {}, children: [], getContext() { return {}; }, setAttribute(key, value) { this[key] = value; }, appendChild(child) { this.children.push(child); } });
  let reloads = 0;
  await vm.runInNewContext(code, {
    matchMedia: () => ({ matches: false }), window: {},
    document: { hidden: false, createElement: element, body: { appendChild: el => appended.push(el) }, querySelectorAll: () => [{ classList: { add: value => revealed.push(value) } }] },
    fetch: async () => { throw new Error("offline"); }, AbortSignal,
    location: { reload: () => reloads++ },
  });
  assert.equal(appended[0].role, "alert");
  assert.match(appended[0].textContent, /maps could not load/);
  appended[0].children[0].onclick();
  assert.equal(reloads, 1);
  assert.deepEqual(revealed, ["in"]);
});

test("closing an explorer before it loads pauses it when ready and restores focus", async () => {
  const html = await read("public/pioneer-outcomes/growth-data.txt");
  const code = html.slice(html.indexOf("let xpFrame = null"), html.indexOf("function buildExplorerCards()"));
  const posts = [];
  let restored = 0, iframeFocus = 0, listener;
  const nodes = {
    "#xp": { hidden: true, open: false, showModal() { this.open = true; }, close() { this.open = false; }, appendChild(frame) { this.frame = frame; } },
    "#xpCancel": { focus() {} }, "#xpLoad": { hidden: true, classList: {add(){}, remove(){}} }, "#xpMsg": {}, "#xpTitle": {}, "#xpRetry": {hidden:true},
  };
  const document = { activeElement: { focus: () => restored++ }, documentElement: { style: { overflow: "clip" } }, createElement: () => ({ setAttribute() {}, focus: () => iframeFocus++, contentWindow: { postMessage: (m, target) => posts.push({ m, target }) } }) };
  const context = vm.createContext({ document, location: { origin }, URL, $: key => nodes[key], RM: false, STY: { k: "observatory" }, STYLES: [{ k: "observatory" }], COMP: [], hideTip() {}, setStyle() {}, clearTimeout() {}, setTimeout: () => 1, addEventListener: (kind, fn) => { if (kind === "message") listener = fn; } });
  vm.runInContext(code, context);
  vm.runInContext("openExplorer('reach')", context);
  const frame = nodes["#xp"].frame;
  const url = new URL(frame.src);
  assert.equal(url.pathname, "/pioneer-outcomes/growth-explorer");
  assert.equal(url.searchParams.get("chapter"), "reach");
  vm.runInContext("closeExplorer()", context);
  listener({ origin: "https://other.example", source: frame.contentWindow, data: { gc: "ready" } });
  assert.equal(posts.length, 1);
  listener({ origin, source: frame.contentWindow, data: { gc: "ready" } });
  assert.equal(posts.at(-1).m.v, true);
  assert.equal(posts.at(-1).target, origin);
  assert.equal(iframeFocus, 0);
  assert.equal(restored, 1);
  assert.equal(document.documentElement.style.overflow, "clip");
});

test("analytics sessions tolerate blocked storage and respect browser privacy signals", async () => {
  const code = ts.transpileModule(await read("lib/browser-session.ts"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const context = vm.createContext({ exports: {}, window: { sessionStorage: { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } } }, navigator: {}, crypto: { randomUUID: () => "01234567-89ab-4cde-8f01-234567890abc" } });
  vm.runInContext(code, context);
  const session = context.exports.getZenBrowserSessionId();
  assert.equal(context.exports.getZenBrowserSessionId(), session);
  for (const signal of [{ doNotTrack: "1" }, { globalPrivacyControl: true }]) {
    Object.assign(context.navigator, signal);
    assert.equal(context.exports.getZenBrowserSessionId(), null);
    delete context.navigator.doNotTrack; delete context.navigator.globalPrivacyControl;
  }
});

test("analytics queues events before downloading the script during idle time", async () => {
  const code = ts.transpileModule(await read("app/site-analytics.tsx"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const events = [], downloads = [], idle = [];
  const context = vm.createContext({ exports: {}, window: { addEventListener: (kind, fn) => events.push({ kind, fn }), requestIdleCallback: fn => idle.push(fn) }, document: { readyState: "loading", getElementById: () => null, createElement: () => ({}), head: { appendChild: el => downloads.push(el) } }, require: id => id.includes("browser-session") ? { browserPrivacySignalIsActive: () => false } : {}, setTimeout });
  vm.runInContext(code, context);
  context.exports.trackZenSiteEvent("page_view", { page_path: "/" });
  assert.ok(context.window.dataLayer.some(args => args[0] === "event"));
  assert.equal(downloads.length, 0);
  events.find(e => e.kind === "load").fn();
  assert.equal(downloads.length, 0);
  idle[0]();
  assert.equal(downloads.length, 1);
  context.exports.trackZenSiteEvent("cta_click");
  assert.equal(downloads.length, 1);
});
