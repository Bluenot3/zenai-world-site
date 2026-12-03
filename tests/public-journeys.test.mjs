import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const { default: worker } = await import("../dist/server/index.js");
const origin = "https://preview.zenai.world";
const environment = { ASSETS: { fetch: async request => {
  try {
    const path = new URL(request.url).pathname;
    return new Response(await readFile(new URL(`../public${path}`, import.meta.url)));
  } catch { return new Response("Not found", { status: 404 }); }
} } };
const render = (path, env = environment) => worker.fetch(new Request(`${origin}${path}`, { headers: { accept: "text/html" } }), env, { waitUntil() {}, passThroughOnException() {} });
const readable = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
const decode = (value) => value.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test("public page links resolve to pages, existing anchors, or downloadable files", async () => {
  const queue = ["/", "/programs", "/start", "/partners", "/work", "/gallery", "/legacy-dossier", "/contact", "/privacy-policy", "/terms-and-conditions", "/refund-policy", "/accessibility-statement", "/ai-literacy-constitution", "/zen-weekly"];
  const pages = new Map();
  const anchors = [];
  for (const path of queue) {
    if (pages.has(path)) continue;
    assert.ok(pages.size < 100, "Unexpected link crawl expansion");
    const response = await render(path);
    assert.equal(response.status, 200, path);
    const html = readable(await response.text());
    pages.set(path, html);
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/gi)) {
      const href = decode(match[1]);
      assert.ok(href && href !== "#" && !/^javascript:/i.test(href), `Empty action on ${path}`);
      const url = new URL(href, `${origin}${path}`);
      if (url.origin !== origin) continue;
      // Dispatch owns SIWC; the isolated Worker must not implement its routes.
      if (url.pathname === "/signin-with-chatgpt") {
        const returnTo = url.searchParams.get("return_to");
        assert.ok(returnTo?.startsWith("/") && !returnTo.startsWith("//"), "Unsafe sign-in return path");
        assert.ok(html.includes('target="_top"'), "Sign-in must use top-level navigation");
        continue;
      }
      const target = `${url.pathname}${url.search}`;
      if (/\.[a-z0-9]+(?:%20.*)?$/i.test(url.pathname)) {
        await access(new URL(`../public${decodeURIComponent(url.pathname)}`, import.meta.url));
      } else {
        if (!pages.has(target)) queue.push(target);
        if (url.hash) anchors.push({ from: path, target, id: decodeURIComponent(url.hash.slice(1)) });
      }
    }
  }
  for (const { from, target, id } of anchors) {
    assert.ok(pages.get(target)?.includes(`id="${id}"`), `${from} links to missing ${target}#${id}`);
  }
});

test("staged programs lead to an honest, context-preserving email inquiry", async () => {
  const programs = await (await render("/programs")).text();
  assert.match(programs, /In development · inquiries only/);
  assert.doesNotMatch(programs, /\/start\?intent=programs/);
  for (const [topic, subject] of [["homeschool-ai-kit", "Homeschool AI Kit availability inquiry"], ["train-the-trainer", "Train-the-Trainer availability inquiry"], ["institutional", "Institutional program scoping inquiry"]]) {
    const contact = await (await render(`/contact?topic=${topic}`)).text();
    assert.ok(contact.includes(`mailto:huxley@zenai.biz?subject=${encodeURIComponent(subject)}`));
    assert.match(contact, /Nothing is submitted until you send your email/);
    const legacy = await render(`/start?intent=programs&program=${topic}`);
    assert.equal(legacy.status, 307);
    assert.ok(legacy.headers.get("location").endsWith(`/contact?topic=${topic}`));
  }
  const hostile = await (await render("/contact?topic=https%3A%2F%2Fevil.example&program=__proto__")).text();
  assert.match(hostile, /Talk with ZEN/);
  assert.doesNotMatch(hostile, /href="https:\/\/evil/);
});

test("missing, retired, empty, and disconnected pages provide real recovery paths", async () => {
  for (const path of ["/missing-page", "/work/missing-page"]) {
    const response = await render(path);
    assert.equal(response.status, 404);
    const html = await response.text();
    assert.match(html, /Continue exploring ZEN/);
    assert.match(html, /href="\/contact\?topic=support"/);
  }
  const retired = await render("/group/example/discussion/retired-post");
  assert.equal(retired.status, 410);
  assert.match(await retired.text(), /href="\/legacy-dossier"/);
  const why = await render("/whyzen");
  assert.equal(why.status, 308);
  assert.equal(why.headers.get("location"), `${origin}/#team`);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("Content service unreachable"); };
  try {
    const result = await render("/work?category=partners", { ...environment, SUPABASE_URL: "https://unreachable.example", SUPABASE_PUBLISHABLE_KEY: "test" });
    assert.equal(result.status, 200);
    const html = await result.text();
    for (const path of ["/legacy-dossier", "/gallery", "/zen-weekly"]) assert.ok(html.includes(`href="${path}"`));
  } finally { globalThis.fetch = originalFetch; }
});

test("partner applications explain review and offer a support route", async () => {
  const html = await (await render("/partners")).text();
  assert.match(html, /require sign-in to submit/);
  assert.match(html, /Agreement signing becomes available only after ZEN publishes approved terms/);
  assert.match(html, /href="\/contact\?topic=partners"/);
  assert.doesNotMatch(html, /Both begin outside Arsenal/);
});
