import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import worker from '../dist/server/index.js';
const render=path=>worker.fetch(new Request('https://preview.zenai.world'+path,{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
const readable=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
const paths=['/about-zen','/zen-ecosystem','/compute-intelligence/recovery','/compute-intelligence/infrastructure','/compute-intelligence/method'];
test('public identities use the supplied ZEN symbol and never a typeset Z placeholder',async()=>{
 for(const path of [...paths,'/programs','/work','/gallery','/legacy-dossier','/contact','/start','/pioneer-outcomes','/ai-literacy-constitution','/privacy-policy','/zen-weekly']){
  const response=await render(path);assert.equal(response.status,200,path);const body=readable(await response.text());
  assert.match(body,/data-zen-brand="official"/,path);assert.doesNotMatch(body,/>\s*Z\s*</,path);
  for(const [,src] of body.matchAll(/<img\b[^>]*data-zen-brand="official"[^>]*src="([^"]+)"/g)){
   assert.match(src,/^\/media\/zen-(?:brand-logo-(?:white|stencil)|mark)-\d+\.webp$/);assert.ok((await readFile(new URL(`../public${src}`,import.meta.url))).length>0);
  }
 }
 const css=await readFile(new URL('../app/home-globals.css',import.meta.url),'utf8');assert.doesNotMatch(css,/content:\s*["']Z["']/);
});
test('brand masters are the exact user-supplied originals',async()=>{
 for(const [name,hash] of [['zen-brand-logo-stencil.png','ed6b4600dca9d8c2d2b67d216479bd2d6efe796b117a149172c9b0e05d6c0bc4'],['zen-brand-logo-white.png','687475c055a66bb814d230ae4c41601b4247e6e3934a2ef48f282c4cd3498da3'],['zen-mark.png','fdcb530d7efca8806a0eb23a8c06ae13b1efb35296c595333f248dc05b4d3d40']]){
  assert.equal(createHash('sha256').update(await readFile(new URL(`../public/${name}`,import.meta.url))).digest('hex'),hash,name);
 }
});
test('company delivery explains completed work and specific relationships without inventing outcomes',async()=>{
 for(const path of ['/about-zen','/work']){
  const body=readable(await(await render(path)).text());
  for(const text of ['SELECTED DELIVERY','three annual AI Pioneer cycles','South Africa','Forward Movers','Pop-Up Pastries &amp; Treats','test-validated','Thinkrr.ai','Inspect Canada','Microsoft 365','SharePoint','recognizing his contribution'])assert.ok(body.includes(text),`${path}: ${text}`);
  assert.match(body,/Youth-development collaboration/);assert.match(body,/Smart Business Solutions client/);assert.doesNotMatch(body,/34,300|guaranteed savings|won the Presidential AI Challenge|\$19\.7M/);
 }
});
test('detailed guides deliver original graphics, unique accessible captions, canonical metadata and working chapters',async()=>{
 for(const path of paths){const response=await render(path);assert.equal(response.status,200,path);const html=await response.text(),body=readable(html);assert.equal((body.match(/<h1\b/g)||[]).length,1,path);assert.equal((body.match(/<main\b/g)||[]).length,1,path);assert.match(html,/noindex, follow/);assert.ok(html.includes(`https://www.zenai.world${path}`));assert.match(body,/<svg\b/);assert.match(body,/CONCEPTUAL PLATE/);assert.match(body,/aria-label="On this page"/);assert.ok(body.length>15000,`${path} lacks substantive content`);
 const ids=[...body.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,`Duplicate graphic/section ids on ${path}`);
 for(const [,id] of body.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(id),`${path} missing chapter ${id}`);
 }
});
test('new ecosystem content keeps public discovery distinct from protected operations and historical evidence',async()=>{
 const ecosystem=readable(await(await render('/zen-ecosystem')).text());assert.match(ecosystem,/protected|Protected/);assert.match(ecosystem,/Arsenal/);assert.match(ecosystem,/in development|availability states/);assert.doesNotMatch(ecosystem,/34,300|Guaranteed savings|always-on execution is verified/);assert.match(ecosystem,/login\?next=/);assert.match(ecosystem,/inspect|Inspect/);
 const about=readable(await(await render('/about-zen')).text());for(const text of ['Alex Leschik','2023','Washington','Smart Business Solutions','Presidential AI Challenge'])assert.ok(about.includes(text));assert.match(about,/recognizing his contribution/);assert.doesNotMatch(about,/won the Presidential AI Challenge/);assert.doesNotMatch(about,/34,300|\$19\.7M/);
});
test('each service guide returns to the existing inquiry and rejects unknown or hostile guide names',async()=>{
 for(const path of paths.filter(p=>p.includes('/compute-intelligence/'))){const html=readable(await(await render(path)).text());assert.match(html,/paid professional assessment|paid diagnostic|paid diagnostic/i);assert.match(html,/inquiry-based pricing/);assert.match(html,/No guaranteed savings/);assert.match(html,/href="\/compute-intelligence(?:\?service=partnership)?#assessment"/);assert.doesNotMatch(html,/\$2,500/);}
 for(const slug of ['missing-guide','__proto__','constructor'])assert.equal((await render('/compute-intelligence/'+slug)).status,404);
 assert.equal((await render('/api/compute-intelligence/inquiries')).status,401);
});
test('established inner pages retain their core content and gain tailored context graphics',async()=>{
 for(const path of ['/programs','/work','/gallery','/legacy-dossier','/contact','/partners']){const response=await render(path);assert.equal(response.status,200,path);const body=readable(await response.text());assert.match(body,/CONCEPTUAL PLATE/);assert.match(body,/href="\/about-zen"/);assert.match(body,/href="\/zen-ecosystem"/);}
 const contact=readable(await(await render('/contact?topic=institutional')).text());assert.match(contact,/Nothing is submitted until you send your email/);
 const programs=readable(await(await render('/programs')).text());assert.match(programs,/In development · inquiries only/);assert.match(programs,/Begin with the learner/);assert.match(programs,/comparison/);
});
