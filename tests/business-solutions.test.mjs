import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../dist/server/index.js";

const origin = "https://preview.zenai.world";
const render = path => worker.fetch(new Request(origin + path, {headers:{accept:"text/html"}}), {
  ASSETS:{fetch:async () => new Response("Not found", {status:404})},
}, { waitUntil(){}, passThroughOnException(){} });
const visible = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
const slugs = [
  "workflow-automation","ai-agents","custom-apps","integrations","knowledge","reporting",
  "arsenal","business-spaces","sovereign","blueprint","compute","white-label","literacy","training","managed-support",
];

test("the homepage sends business visitors to a public directory without loading the grid or the Arsenal login for Business Spaces", async () => {
  const home = visible(await (await render("/")).text());
  for (const action of ["header-business","homepage-hero-secondary","gateway-route-02","final-router-business","mobile-business"]) {
    const link = home.match(new RegExp('<a [^>]*data-zen-cta="' + action + '"[^>]*>'))?.[0];
    assert.ok(link?.includes('href="/business-solutions"'), action);
  }
  assert.doesNotMatch(home,/zen-biz-list|next=%2Fbusiness-spaces%2Fnew|\/media\/business\//);
  for (const path of ["/start", "/zen-ecosystem", "/contact", "/about-zen", "/partners"]) {
    assert.ok(visible(await (await render(path)).text()).includes('href="/business-solutions"'), path);
  }
});

test("the public catalog, structured data, shareable anchors and images agree", async () => {
  const response = await render("/business-solutions");
  assert.equal(response.status, 200);
  const html = await response.text(), page = visible(html);
  assert.match(html, /<link rel="canonical" href="https:\/\/www\.zenai\.world\/business-solutions"/);
  assert.equal((page.match(/<h1\b/g) || []).length, 1);
  assert.ok(page.includes('aria-label="Search solutions"'));
  assert.ok(page.includes('aria-label="Filter solutions"'));
  assert.equal((page.match(/class="zen-biz-item"/g) || []).length, slugs.length);
  const data = JSON.parse(html.match(/<script[^>]*id="zen-business-services"[^>]*>(.*?)<\/script>/s)[1]);
  assert.deepEqual(data.itemListElement.map(({itemOffered})=>itemOffered.url.split("#")[1]), slugs);
  for(const slug of slugs) {
    assert.ok(page.includes('id="' + slug + '"') && page.includes('href="#' + slug + '"'),slug);
    const image = '/media/business/' + slug + '.webp';
    assert.ok(page.includes('src="' + image + '"'),slug);
    const bytes = await readFile(new URL('../dist/client' + image, import.meta.url));
    assert.equal(bytes.subarray(8,12).toString(),"WEBP",slug);
  }
  assert.ok((await (await render('/sitemap.xml')).text()).includes('https://www.zenai.world/business-solutions'));
});

test("former solution and business addresses preserve campaign attribution",async () => {
  for(const path of ["/solutions", "/business", "/businesses/", "/smart-business-solutions", "/for-business", "/business-services"]) {
    const res = await render(path + "?utm_campaign=summer");
    assert.equal(res.status,308,path);
    assert.equal(res.headers.get("location"),origin + "/business-solutions?utm_campaign=summer");
  }
});

test("only catalog entries can select an inquiry email subject",async () => {
  const html = await (await render('/business-solutions')).text();
  const data = JSON.parse(html.match(/<script[^>]*id="zen-business-services"[^>]*>(.*?)<\/script>/s)[1]);
  for (const {itemOffered} of data.itemListElement) {
    const slug = itemOffered.url.split("#")[1];
    const page = visible(await (await render('/contact?topic=business&service=' + slug)).text());
    assert.ok(page.includes("mailto:huxley@zenai.biz?subject=" + encodeURIComponent("ZEN project inquiry — "+itemOffered.name)),slug);
  }
  const fallback = visible(await (await render("/contact?topic=business&service=__proto__")).text());
  assert.match(fallback,/subject=Business%20solution%20scoping%20inquiry/);
});

// Compile the same TypeScript and JSX as the directory, including the tracked
// Arsenal link builder. These cards normally mount on a hash change in-browser.
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const bundle = buildSync({
  stdin: {
    contents: `
      export * from "./app/business-solutions/showcases";
      export * from "./app/business-solutions/service-showcase";
      export * from "./lib/business-services";
    `,
    resolveDir: process.cwd(),
  },
  platform:"node", bundle:true, write:false, jsx:"automatic", packages:"external", format:"cjs",
});
const compiled = { exports: {} };
new Function("module","require",bundle.outputFiles[0].text)(compiled, createRequire(import.meta.url));
const { services, showcases, agentBrief, capacityEstimate, ServiceShowcase } = compiled.exports;

test("each service has a unique illustration, complete walkthrough, scoped CTA and usable brief",async()=>{
  assert.deepEqual(Object.keys(showcases),slugs);
  const briefs = new Set();
  for (const service of services) {
    const {slug,name} = service;
    const story = showcases[slug];
    const markup = renderToStaticMarkup(createElement(ServiceShowcase,{service}));
    const art = "/media/business/plate-"+slug+".webp";
    assert.ok(markup.includes(art) && markup.includes("/contact?topic=business&amp;service="+slug),slug);
    const image = await readFile(new URL("../dist/client"+art,import.meta.url));
    assert.equal(image.subarray(8,12).toString(),"WEBP");
    assert.equal(new Set(story.steps.map(step=>step[0])).size,3);
    assert.ok(story.steps.every(step=>step.length===3 && step[2].length>50));
    const prompt=agentBrief(service);
    assert.ok(prompt.includes(name) && prompt.includes("#"+slug) && prompt.includes("huxley@zenai.biz"));
    assert.ok(!prompt.includes("undefined"));
    if (service.resource) assert.ok(prompt.includes(service.resource.href));
    briefs.add(prompt);
  }
  assert.equal(briefs.size,15);
});

test("Arsenal links hand off to the selected product with campaign tracking",()=>{
  for (const [slug,path] of [["ai-agents","/agents/new"],["business-spaces","/business-spaces/new"],["knowledge","/files"]]) {
    const url=new URL(services.find(s=>s.slug===slug).resource.href);
    assert.equal(url.origin+url.pathname,"https://arsenal.world/login");
    const target=new URL(url.searchParams.get("next"),url.origin);
    assert.equal(target.pathname,path);
    assert.equal(target.searchParams.get("utm_source"),"zenai.world");
  }
});

test("capacity estimate accounts for review time, negative returns, and invalid fields",()=>{
  assert.equal(capacityEstimate(["300","12","7"]),"25 hours freed per month");
  assert.equal(capacityEstimate(["30","2","4"]),"1 hour added per month");
  assert.equal(capacityEstimate(["0","1","4"]),"No change in monthly hours");
  for (const bad of [["","1","1"],["2.7","5","4"],["-3","5","4"],["8","5","Infinity"]]) {
    assert.equal(capacityEstimate(bad),undefined);
  }
  const brief=agentBrief(services.find(s=>s.slug==="blueprint"),["120","20","8"]);
  assert.ok(brief.includes("120 tasks/month")&&brief.includes("24 hours freed per month"));
});
