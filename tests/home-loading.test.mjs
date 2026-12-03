import assert from "node:assert/strict";
import test from "node:test";
import { performance } from "node:perf_hooks";

const { default: worker } = await import("../dist/server/index.js");
const environment = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
// Initialize Vinext's fetch wrapper before replacing the transport in tests.
await (await worker.fetch(new Request("https://loading-test-init.zenai.world/", {
  headers: { accept: "text/html" },
}), environment, { waitUntil() {}, passThroughOnException() {} })).text();
let sequence = 0;
const visibleText = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

function fixture(name) {
  const stored = new Map();
  const pending = [];
  let writes = 0;
  const cache = {
    match: async request => stored.get(request.url)?.clone(),
    put: async (request, response) => {
      const bytes = await response.arrayBuffer();
      stored.set(request.url, new Response(bytes, { status: response.status, headers: response.headers }));
      writes++;
    },
  };
  const origin = `https://${name}-${++sequence}.zenai.world`;
  const ctx = { waitUntil: promise => pending.push(promise), passThroughOnException() {} };
  const request = (path = "/", headers = {}, method = "GET") => new Request(`${origin}${path}`, {
    method, headers: { accept: "text/html", ...headers },
  });
  return {
    stored, cache, request,
    render: (request, extraEnv = {}) => worker.fetch(request, { ...environment, ...extraEnv }, ctx),
    flush: async () => { await Promise.all(pending.splice(0)); },
    writes: () => writes,
    age: milliseconds => {
      for (const [key, response] of stored) {
        const headers = new Headers(response.headers);
        headers.set("X-Zen-Home-Stored-At", String(Date.now() - milliseconds));
        stored.set(key, new Response(response.clone().body, { headers }));
      }
    },
  };
}

async function withCache(f, action) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "caches");
  Object.defineProperty(globalThis, "caches", { configurable: true, value: { default: f.cache } });
  try { await action(); }
  finally {
    await f.flush();
    if (descriptor) Object.defineProperty(globalThis, "caches", descriptor);
    else delete globalThis.caches;
  }
}

test("edge cache returns the entire identical homepage without repeating public reads", async () => {
  const f = fixture("complete-home");
  const originalFetch = globalThis.fetch;
  let reads = 0;
  globalThis.fetch = async () => { reads++; return Response.json([]); };
  const env = { SUPABASE_URL: "https://complete-home-content.example", SUPABASE_PUBLISHABLE_KEY: "test-public" };
  try {
    await withCache(f, async () => {
      const first = await f.render(f.request("/", { cookie: "__cf_bm=bot-token; _ga=analytics" }), env);
      assert.equal(first.headers.get("X-Zen-Home-Cache"), "MISS");
      const html = await first.text();
      await f.flush();
      assert.equal(f.writes(), 1);
      const readsAfterFirstVisit = reads;
      globalThis.fetch = async () => { throw new Error("Cache hit must not use the content service"); };
      const second = await f.render(f.request(), env);
      assert.equal(second.headers.get("X-Zen-Home-Cache"), "HIT");
      assert.equal(await second.text(), html);
      assert.equal(reads, readsAfterFirstVisit);
      assert.equal(second.headers.get("cache-control"), "no-store, must-revalidate");
      assert.equal(second.headers.get("X-Zen-Home-Stored-At"), null);
      assert.match(second.headers.get("content-security-policy"), /frame-ancestors 'self' https:\/\/chatgpt\.com/);
      assert.ok(visibleText(html).includes("AI built for real work."));
      for (const content of ["certificate-showcase", "id=\"zen-main-content\"", "pioneer-outcomes", "zen-weekly", "Build with Arsenal"]) assert.ok(html.includes(content), content);
      for (const key of f.stored.keys()) assert.match(key, /__zen_home_build=/);
    });
  } finally { globalThis.fetch = originalFetch; }
});

test("stale homepage is immediate, refreshes in the background, and cannot outlive hard expiry", async () => {
  const f = fixture("refresh-home");
  await withCache(f, async () => {
    const initial = await (await f.render(f.request())).text();
    await f.flush();
    f.age(6_000);
    const stale = await f.render(f.request());
    assert.equal(stale.headers.get("X-Zen-Home-Cache"), "REFRESHING");
    assert.equal(await stale.text(), initial);
    await f.flush();
    assert.equal(f.writes(), 2);
    f.age(31_000);
    const expired = await f.render(f.request());
    assert.equal(expired.headers.get("X-Zen-Home-Cache"), "MISS");
    assert.ok(visibleText(await expired.text()).includes("AI built for real work"));
  });
});

test("a degraded refresh does not replace the last complete homepage", async () => {
  const f = fixture("retain-home");
  const originalFetch = globalThis.fetch;
  try {
    await withCache(f, async () => {
      const html = await (await f.render(f.request())).text();
      await f.flush();
      f.age(6_000);
      globalThis.fetch = async () => new Response("Unavailable", { status: 503 });
      const failedEnv = { SUPABASE_URL: "https://retain-home-unavailable.example", SUPABASE_PUBLISHABLE_KEY: "test-public" };
      const stale = await f.render(f.request(), failedEnv);
      assert.equal(await stale.text(), html);
      await f.flush();
      assert.equal(f.writes(), 1);
      // Previously failed, coalesced RPC results must still mark later renders
      // as degraded instead of being mistaken for a healthy empty publication.
      const repeated = await f.render(f.request("/", { "cache-control": "no-cache" }), failedEnv);
      assert.equal(repeated.headers.get("X-Zen-Home-Cache"), "MISS");
      await repeated.text();
      await f.flush();
      assert.equal(f.writes(), 1);
    });
  } finally { globalThis.fetch = originalFetch; }
});

test("application sessions, RSC, mutations, query strings, and other pages bypass the HTML cache", async () => {
  const f = fixture("bypass-home");
  await withCache(f, async () => {
    await (await f.render(f.request())).text();
    await f.flush();
    for (const request of [
      f.request("/", { authorization: "Bearer session" }),
      f.request("/", { cookie: "app-session=visitor" }),
      f.request("/", { rsc: "1" }),
      f.request("/", { "next-router-prefetch": "1" }),
      f.request("/?campaign=custom"),
      f.request("/programs"),
      f.request("/", {}, "POST"),
      f.request("/", {}, "HEAD"),
    ]) {
      const response = await f.render(request);
      assert.equal(response.headers.get("X-Zen-Home-Cache"), null, `${request.method} ${request.url}`);
      await response.text();
    }
    assert.equal(f.writes(), 1);
    const forced = await f.render(f.request("/", { "cache-control": "no-cache" }));
    assert.equal(forced.headers.get("X-Zen-Home-Cache"), "MISS");
    await forced.text();
  });
});

test("homepage still renders if edge caching is unavailable", async () => {
  const f = fixture("cache-outage");
  f.cache.match = async () => { throw new Error("Cache unavailable"); };
  f.cache.put = async () => { throw new Error("Cache unavailable"); };
  await withCache(f, async () => {
    const response = await f.render(f.request());
    assert.equal(response.status, 200);
    assert.ok(visibleText(await response.text()).includes("AI built for real work"));
    await f.flush();
    const second = await f.render(f.request());
    assert.equal(second.headers.get("X-Zen-Home-Cache"), "HIT");
    assert.equal(second.headers.get("X-Zen-Home-Cache-Tier"), "memory");
    assert.ok(visibleText(await second.text()).includes("AI built for real work"));
  });
});

test("a stalled upstream or response body cannot hold the homepage open indefinitely", async () => {
  const originalFetch = globalThis.fetch;
  try {
    for (const mode of ["fetch", "body"]) {
      const f = fixture(`deadline-${mode}`);
      let calls = 0;
      const signals = [];
      globalThis.fetch = async (_input, init) => {
        calls++;
        signals.push(init.signal);
        if (mode === "fetch") return new Promise(() => {});
        return { ok: true, json: () => new Promise(() => {}) };
      };
      await withCache(f, async () => {
        const started = performance.now();
        const response = await f.render(f.request(), {
          SUPABASE_URL: `https://deadline-${mode}.example`, SUPABASE_PUBLISHABLE_KEY: "test-public",
        });
        const html = await response.text();
        const elapsed = performance.now() - started;
        assert.equal(response.status, 200);
        assert.ok(visibleText(html).includes("AI built for real work"));
        assert.ok(elapsed < 2_500, `${mode} held the homepage for ${Math.round(elapsed)} ms`);
        assert.ok(calls <= 5, `${calls} public reads were repeated`);
        assert.ok(signals.every(signal => signal.aborted));
        await f.flush();
        assert.equal(f.writes(), 0, "An incomplete fallback must not enter the edge cache");
      });
    }
  } finally { globalThis.fetch = originalFetch; }
});
