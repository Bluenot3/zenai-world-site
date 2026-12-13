import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
async function evaluate(path,globals={}){const code=ts.transpileModule(await read(path),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;const context=vm.createContext({exports:{},...globals});vm.runInContext(code,context);return context.exports;}

test('scroll progress updates only the meter and keeps the live Solutions anchor', async () => {
  const listeners = new Map(), frames = [], values = [], effects = [];
  const meter = {style: {setProperty: (key, value) => values.push([key, value])}};
  const root = {
    querySelector: selector => selector === '.reading-progress span' ? meter : null,
    querySelectorAll: () => [],
    style: {setProperty: () => assert.fail('A scroll must not invalidate the homepage subtree')},
  };
  const window = {
    innerHeight: 800, scrollY: 0,
    addEventListener: (name, listener) => listeners.set(name, listener),
    removeEventListener: name => listeners.delete(name),
  };
  const document = {
    ...window, documentElement: {scrollHeight: 2800},
    querySelector: () => root, getElementById: id => id === 'what-zen-delivers' ? {} : null,
  };
  const api = await evaluate('app/home-effects.tsx', {
    require: () => ({useEffect: effect => effects.push(effect)}),
    window, document, location: {hash: '#what-zen-delivers', replace: () => assert.fail('Unexpected redirect')},
    requestAnimationFrame: cb => frames.push(cb), cancelAnimationFrame() {},
  });
  api.default();
  const cleanup = effects[0]();
  window.scrollY = 1000;
  listeners.get('scroll')();
  listeners.get('scroll')();
  assert.equal(frames.length, 1);
  frames[0]();
  assert.deepEqual(values, [['--reading-progress','0'], ['--reading-progress','0.5']]);
  cleanup();
  assert.equal(listeners.size, 0);
});

test('motion stays bounded and uses the small local artwork at runtime', async () => {
  const css = await read('app/performance.css');
  const snow = await read('lib/solutions-snow.ts');
  const paper = await read('app/sovereign-contribution.module.css');
  const contribution = await read('app/sovereign-contribution.tsx');
  assert.match(css, /\[data-motion-visible="false"\] \*\s*,[^{}]+\{\s*animation-play-state:\s*paused\s*!important/);
  assert.doesNotMatch(snow, /toDataURL|requestAnimationFrame|createElement\(["']canvas/);
  assert.doesNotMatch(paper, /treasury-guilloche-paper\.png/);
  assert.match(contribution, /imageSettings=\{\{\s*src: "\/brand-artwork\/zen-mark-256\.webp"/);
  const sizes = await Promise.all(['bank','drift-1','drift-2','drift-3','drift-4'].map(async name => {
    const file = await readFile(new URL('../public/media/solutions-snow/' + name + '.webp',import.meta.url));
    assert.equal(file.toString('ascii', 8, 16), 'WEBPVP8L');
    return file.length;
  }));
  assert.ok(sizes.reduce((total,n)=>total+n,0) < 150_000);
});

test('solutions snow alternates between flurries, settling, and clear periods', async () => {
  const {snowPhase, SNOW_CYCLE} = await evaluate('lib/solutions-snow.ts', { require: () => ({}) });
  const start = 123456789;
  for (const [minute, falling, settled, next] of [
    [0, true, true, 48], [48, false, true, 63], [63, true, true, 120],
    [120, false, true, 210], [210, false, false, 360],
  ]) {
    for (const cycle of [0, 1, 4]) {
      const phase = snowPhase(start + cycle * SNOW_CYCLE + minute * 60000, start);
      assert.equal(phase.falling, falling);
      assert.equal(phase.settled, settled);
      assert.equal(phase.untilChange, (next - minute) * 60000);
    }
  }
  assert.equal(snowPhase(start - 1, start).elapsed, 0);
});

test('stock homepage messaging upgrades while custom editor copy and routing survive',async()=>{
 const api=await evaluate('lib/homepage-messaging.ts');
 const old={eyebrow:'A new treasury of human capability · Series 2026',headline:'Intelligence becomes capability.',subheadline:'ZEN AI Co. builds agentic systems for organizations and landmark literacy programs for people—turning intelligence into useful, human-led capability.',primaryDestination:'PARTNER',featuredMediaId:'approved-image'};
 const next=api.homepageMessage(old);assert.equal(next.headline,'AI built for real work.');assert.match(next.subheadline,/reduce repetitive work/);assert.equal(next.primaryDestination,'PARTNER');assert.equal(next.featuredMediaId,'approved-image');assert.equal(old.headline,'Intelligence becomes capability.');
 const custom={eyebrow:'Approved by the company',headline:'A custom approved headline',subheadline:'A custom customer proposition',primaryDestination:'PROGRAMS'};
 assert.deepEqual(JSON.parse(JSON.stringify(api.homepageMessage(custom))),custom);
 assert.deepEqual(Array.from(api.homepageHeadlineLines(next.headline)),['AI built for','real work.']);
 assert.deepEqual(Array.from(api.homepageHeadlineLines(custom.headline)),['A','custom approved headline']);
});

async function bentoFixture(){
 const slots=[];let cursor=0,effects=[],scheduled=false,listener,removed=0,query;
 const hooks={useId:()=>':value-fixture:',useRef:value=>{const i=cursor++;return slots[i]??={current:value};},useState:initial=>{const i=cursor++;slots[i]??={value:initial};return[slots[i].value,value=>{const next=typeof value==='function'?value(slots[i].value):value;if(next!==slots[i].value){slots[i].value=next;scheduled=true;}}];},useEffect:(fn,deps)=>{const i=cursor++;if(!slots[i]){slots[i]={deps};effects.push(()=>slots[i].cleanup=fn());}}};
 const api=await evaluate('app/value-bento.tsx',{require:name=>name==='react'?hooks:name.includes('jsx-runtime')?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}:name.includes('browser-lifecycle')?{subscribeMediaChange:(_query,fn)=>{listener=fn;return()=>removed++;}}:{default:new Proxy(()=>null,{get:(_,key)=>key})},matchMedia:()=>query={matches:false},requestAnimationFrame:()=>{throw new Error('The bento must not start a JS render loop');},setInterval:()=>{throw new Error('The bento must not start an autoplay timer');}});
 let tree;
 function render(){do{scheduled=false;cursor=0;effects=[];tree=api.default({buildHref:'https://arsenal.world/login?next=approved-build'});effects.forEach(fn=>fn());}while(scheduled);return tree;}
 function find(predicate,node){if(arguments.length===1)node=tree;if(!node||typeof node!=='object')return; if(predicate(node))return node;const children=node.props?.children;for(const child of Array.isArray(children)?children.flat(Infinity):[children]){const match=find(predicate,child);if(match)return match;}}
 render();return{api,render,find,root:()=>tree,reduced(value){query.matches=value;listener();render();},cleanup(){slots.forEach(s=>s?.cleanup?.());return removed;}};
}

test('business workflow selectors update the readable example and maintain one pressed choice',async()=>{
 const f=await bentoFixture();
 const button=name=>f.find(n=>n.type==='button'&&n.props.children===name);
 button('Customer service').props.onClick();f.render();assert.equal(button('Customer service').props['aria-pressed'],true);assert.equal(button('Operations').props['aria-pressed'],false);
 assert.ok(f.find(n=>n.type==='h4'&&n.props.children==='Give your team the context to respond.'));
 assert.ok(f.find(n=>n.type==='div'&&n.props['data-workflow']==='service'));
 button('People & teams').props.onClick();f.render();assert.ok(f.find(n=>n.type==='h4'&&n.props.children==='A better handoff for people and information.'));
 assert.equal(f.api.WORKFLOW_EXAMPLES[2].steps[2],'Review the checklist');
 assert.ok(f.find(n=>n.props?.href==='/business-solutions'));
 assert.equal(f.cleanup(),1);
});

test('card motion respects manual pause, OS changes, and listener cleanup',async()=>{
 const f=await bentoFixture();const control=()=>f.find(n=>n.type==='button'&&'disabled'in n.props);
 assert.equal(f.root().props['data-bento-paused'],false);control().props.onClick();f.render();assert.equal(f.root().props['data-bento-paused'],true);assert.equal(control().props['aria-pressed'],true);
 f.reduced(true);assert.equal(control().props.disabled,true);assert.equal(f.root().props['data-bento-paused'],true);
 f.reduced(false);assert.equal(f.root().props['data-bento-paused'],true,'manual pause remains after the OS preference changes');
 control().props.onClick();f.render();assert.equal(f.root().props['data-bento-paused'],false);
 assert.equal(f.cleanup(),1);
});

test('homepage serves clear offers, visible delivery examples and existing evidence boundaries',async()=>{
 const {default:worker}=await import('../dist/server/index.js');
 const response=await worker.fetch(new Request('https://value-test.zenai.world/'),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
 const html=await response.text();
 assert.equal(response.status,200);assert.equal(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(),'AI built for real work.');
 assert.ok(html.indexOf('id="what-zen-delivers"')<html.indexOf('id="presidential-recognition"'));
 for(const text of ['Explore business solutions','Forward Movers','Pop-Up Pastries','three annual AI Pioneer cycles','South African replication','test-validated','Illustrative workflow'])assert.match(html,new RegExp(text,'i'));
 assert.match(html,/href="\/business-solutions"/);assert.match(html,/href="\/programs"/);assert.match(html,/href="\/partners"/);assert.match(html,/href="\/pioneer-outcomes\/data#why"/);
 const theater = html.split('aria-label="Arsenal live animation collection"')[1]?.split('</section>')[0];
 assert.ok(theater);
 assert.doesNotMatch(theater, /View sample PDF|zen-ai-co-credential\.pdf|<p\b/);
 assert.match(theater, /role="img" aria-label="Engraved world/);
 const bento=html.slice(html.indexOf('id="what-zen-delivers"'),html.indexOf('id="presidential-recognition"'));
 assert.doesNotMatch(bento,/\$\d|guaranteed|completion rate|33,000|42 states|sold|LIVE TELEMETRY/i);
 assert.match(html,/In development/);
});
