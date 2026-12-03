import assert from "node:assert/strict";
import test from "node:test";

test("The Gap preserves its section without exposing a private artifact or broken media URLs", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const response = await worker.fetch(new Request("https://gap-test.zenai.world/"), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
  assert.equal(response.status, 200);
  const html = await response.text();
  const gap = html.indexOf('id="zen-gap"');
  assert.ok(gap > html.indexOf('id="what-zen-delivers"'));
  const section = html.slice(gap, html.indexOf("</section>", gap));
  assert.match(section, /Every business runs on/);
  assert.match(section, /Example workflow/);
  assert.doesNotMatch(section, /<video|<iframe|claude\.ai\/artifact|zen-the-gap-loop-dental|watch the full/i);
});
