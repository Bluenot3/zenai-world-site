import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import test from 'node:test';
import worker from '../dist/server/index.js';
const render=path=>worker.fetch(new Request('https://preview.zenai.world'+path,{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
const visible=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
test('Compute program renders descriptive SEO, two bounded services and draft availability',async()=>{
 const response=await render('/compute-intelligence');assert.equal(response.status,200);const html=await response.text(),body=visible(html);
 assert.match(html,/<title>AI Compute Recovery &amp; Infrastructure Intelligence \| ZEN AI Co\.<\/title>/);assert.match(html,/<link rel="canonical" href="https:\/\/www\.zenai\.world\/compute-intelligence"/);assert.match(html,/<meta name="robots" content="noindex, follow"/);assert.match(html,/"@type":"Service"/);
 for(const text of ['Compute Recovery &amp; Optimization','Stranded Infrastructure Intelligence','PROGRAM PREVIEW','Compute Recovery Diagnostic','Compute Economics Explorer','Illustrative estimates only.','POWERED &amp; OPERATIONAL']) assert.ok(body.includes(text),text);
 assert.match(body,/pricing are agreed before an engagement begins/);assert.match(body,/Savings require a verified baseline and are not guaranteed/);assert.doesNotMatch(body,/\$2,500|Guaranteed savings|Trusted by/);
 assert.match(body,/href="\/privacy-policy"/);assert.match(body,/id="zen-main-content"/);assert.match(body,/aria-label="Assessment progress"/);
 const cssFiles=[...html.matchAll(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g)].map(m=>m[1]);let bytes=0;for(const file of cssFiles)bytes+=(await stat(new URL('../dist/client'+file,import.meta.url))).size;assert.ok(bytes<100_000,`Compute CSS budget exceeded: ${bytes}`);
});
test('partnership URL initializes the conditional branch and the private register exposes no lead records in HTML',async()=>{
 const partner=await(await render('/compute-intelligence?service=partnership')).text();assert.match(partner,/initialMode[^\n]{0,100}partnership/);
 const owner=await render('/compute-intelligence/inquiries');assert.equal(owner.status,200);const html=await owner.text();assert.match(html,/Sign in with ChatGPT/);assert.match(html,/return_to=%2Fcompute-intelligence%2Finquiries/);assert.match(html,/target="_top"/);assert.doesNotMatch(visible(html),/compute-test@example.com|ZCI-2026-/);assert.match(html,/noindex, nofollow/);
});
test('homepage integrates Compute without displacing the established ecosystem pathways',async()=>{
 const html=visible(await(await render('/')).text());for(const label of ['Build with Arsenal','Transform a Business','Explore Programs','Partner with ZEN','Compute Intelligence'])assert.ok(html.includes(label),label);assert.match(html,/href="\/compute-intelligence"/);
 const navigation=await readFile(new URL('../app/zen-hub.tsx',import.meta.url),'utf8');assert.match(navigation,/\["Compute Intelligence", "\/compute-intelligence"\]/);
});
