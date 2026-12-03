import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const html = await read('public/pioneer-outcomes/growth-data.txt');
const data = JSON.parse(await read('public/pioneer-outcomes/growth-maps-060746d1e52f3c0e.json')).nat;
const helpers = html.slice(html.indexOf('function surveyEstimate('), html.indexOf('// ============================================================ style switching'));
const context = vm.createContext({Number,fmt:n=>Math.round(n).toLocaleString('en-US'),pct:n=>(n*100).toFixed(1)+'%',oneIn:n=>'1 in '+Math.round(1/n),esc:s=>String(s).replace(/</g,'&lt;'),row:(k,v)=>`${k}: ${v}\n`});
vm.runInContext(helpers,context);

test('period-specific estimates and margins keep count uncertainty separate from percentages',()=>{
 const t=[1000,50,12,1200,180,9,800,50000,200,4];
 assert.equal(context.surveyEstimate(t).share,.05);
 assert.equal(context.surveyEstimate(t,true).share,.15);
 assert.equal(context.surveyEstimate(t,true).margin,null,'county field 9 is area');
 assert.equal(context.surveyEstimate(t,true,true).margin,4,'state field 9 is historical count MOE');
 const current=context.tipCounty('County',t), old=context.tipCounty('County',t,{historical:true});
 assert.match(current,/ACS 2020–2024/);assert.match(current,/Estimated children without: 50 ± 12/);
 assert.doesNotMatch(current,/5\.0% ±/);
 assert.match(old,/ACS 2015–2019/);assert.match(old,/Estimated children without: 180/);
 assert.match(old,/Children under 18 in households: 1,200/);assert.match(old,/Count margin unavailable/);
 assert.match(context.tipCounty('County',t,{dens:true,metric:'dens'}),/250 children \/ sq mi/);
});

test('zero estimates, missing denominators and non-comparable periods remain distinct',()=>{
 const zeros=data.coT.filter(t=>t[0]>0&&t[1]===0);
 assert.equal(zeros.length,96);
 for(const t of zeros)assert.match(context.tipCounty('Zero estimate',t),/0\.0% estimated without broadband/);
 const absent=data.coT.filter(t=>t[0]===0);assert.equal(absent.length,2);
 for(const t of absent)assert.match(context.tipCounty('No denominator',t),/Estimate unavailable/);
 const historicMissing=data.coT.filter(t=>!(t[3]>0));
 assert.equal(data.coT.filter(t=>t[3]<0).length,11);
 assert.equal(historicMissing.length,12);
 for(const t of historicMissing)assert.match(context.tipCounty('Changed boundary',t,{historical:true}),/Not comparable \/ unavailable/);
 assert.match(context.tipCounty('<script>',zeros[0]),/&lt;script>/);
});

test('national map, state totals and public-school aggregates reconcile with the published snapshot',()=>{
 for(const [field,key] of [[0,'u18'],[1,'wo'],[5,'sch'],[6,'g612']]){
  assert.equal(data.coT.reduce((n,t)=>n+t[field],0),data.nation[key]);
  assert.equal(data.stT.reduce((n,t)=>n+t[field],0),data.nation[key]);
 }
 assert.equal(data.stT.reduce((n,t)=>n+t[3],0),data.nation.u18_19);
 assert.equal(data.stT.reduce((n,t)=>n+t[4],0),data.nation.wo_19);
 assert.equal(data.stT.length,51);
});

test('rapid period changes finish at the last request, including reduced-motion completion',()=>{
 let atlas; const animations=new Set(), nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',innerHTML:'',setAttribute(){}});return nodes.get(id);};
 const c=vm.createContext({comp:(id,def)=>atlas=def,stopAnim:a=>animations.delete(a),anim:(dur,fn,done)=>{const a={dur,fn,done};animations.add(a);return a;},hideTip(){},E:{sine:t=>t},lerp:(a,b,t)=>a+(b-a)*t,$:node});
 const start=html.indexOf("comp('why', {");const end=html.indexOf('\nfunction kidSVG',start);
 vm.runInContext(html.slice(start,end),c);
 const calls=[];Object.assign(atlas,{k:1,v:{setHi(){},render(){},busy:false},detail(){},apply(k){this.k=k;calls.push(k);}});
 atlas.morph(0);const obsolete=[...animations][0];obsolete.fn(.2);
 atlas.morph(1);atlas.morph(0,0);
 assert.equal(animations.size,1);assert.equal(atlas.period,0);
 const current=[...animations][0];current.fn(1);current.done();
 assert.equal(atlas.k,0);assert.equal(atlas.v.busy,false);assert.match(node('#natStatus').textContent,/2015–2019/);
 assert.notEqual(current,obsolete);
});

test('atlas discovery, survey provenance and stable controls are present without a 3D prerequisite',async()=>{
 const home=await read('app/zen-hub.tsx'), directory=await read('app/components/zen/ExploreZEN.tsx');
 assert.ok((home.match(/\/pioneer-outcomes\/data#why/g)||[]).length>=2);
 assert.match(home, /className="secondary-button hero-history-button" href="\/pioneer-outcomes"/);
 assert.match(directory,/U\.S\. access atlas/);
 assert.ok(html.indexOf('id="why"')<html.indexOf('id="hero"'));
 assert.match(html, /<h1 class="atlas-title">Opportunity, mapped\.<\/h1>/);
 assert.ok(html.indexOf('id="why"')<html.indexOf('id="explorer"'));
 assert.match(html,/id="natState"/);assert.match(html,/id="natReset"/);assert.match(html,/id="motionBtn"/);
 assert.match(html,/Intermediate colors are interpolated, not annual estimates/);
 assert.doesNotMatch(html,/Other 48 states|Today:|No kids measured|2019 \+ Math\.round/);
 assert.match(html,/Chugach and Copper River/);assert.match(html,/remain unverified/);
 assert.match(html,/webglcontextlost/);
 const explorer=await read('public/pioneer-outcomes/growth-explorer.txt');
 assert.match(explorer,/50 states and DC/);assert.match(explorer,/contextFailed/);
 assert.match(explorer,/if \(!reduceMotion\) T \+= dt/);
 assert.match(explorer,/composer\.setPixelRatio\(DPR\)/);
});

test('downloadable state and county tables preserve every geography, period and count',async()=>{
 const parse=text=>text.trim().split(/\r?\n/).map(line=>line.slice(1,-1).split('","').map(v=>v.replaceAll('""','"')));
 for(const [file,tables,states] of [['us-access-states.csv',data.stT,true],['us-access-counties.csv',data.coT,false]]){
  const [header,...rows]=parse(await read('public/pioneer-outcomes/'+file));
  assert.equal(rows.length,tables.length);assert.equal(header[7],'approx_90pct_count_moe');
  rows.forEach((r,i)=>{const t=tables[i];assert.equal(+r[4],t[0]);assert.equal(+r[5],t[1]);assert.equal(+r[7],t[2]);assert.equal(r[3],'2020-2024');assert.equal(r[8],'2015-2019');assert.equal(r[13],'2023-2024');assert.equal(+r[14],t[5]);assert.equal(+r[15],t[6]);if(t[3]<0)assert.equal(r[9],'');if(!states)assert.equal(r[12],'','land area must never become historical MOE');});
 }
});

test('3D rendering modules resolve locally through a complete, versioned import graph',async()=>{
 const {stat}=await import('node:fs/promises');
 const explorer=await read('public/pioneer-outcomes/growth-explorer.txt');
 assert.doesNotMatch(explorer,/https:\/\/cdn\.jsdelivr/);
 for(const doc of [html,explorer]){
  const imports=JSON.parse(doc.match(/<script type="importmap">([^<]+)<\/script>/)[1]).imports;
  assert.equal(imports.three,'/pioneer-outcomes/vendor/three-r160/three.module.min.js');
  const visited=new Set();
  const verify=async path=>{if(visited.has(path))return;visited.add(path);const source=await read('public'+path);for(const [,dependency]of source.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)){const target=dependency==='three'?imports.three:dependency.startsWith('three/addons/')?imports['three/addons/']+dependency.slice(13):dependency.startsWith('.')?new URL(dependency,'https://test'+path).pathname:null;assert.ok(target,dependency);assert.ok((await stat(new URL('../public'+target,import.meta.url))).size>0,target);await verify(target);}};
  for(const [,part] of doc.matchAll(/(?:import\s*\(?\s*|from\s*)['"](three[^'"]*)['"]/g))await verify(part==='three'?imports.three:imports['three/addons/']+part.slice(13));
  assert.ok(visited.size>=10);
 }
});

test('pausing the 3D scene settles pending views, data callbacks and camera transitions',async()=>{
 const source=await read('public/pioneer-outcomes/growth-explorer.txt');
 const logic=source.slice(source.indexOf('function setReducedMotion(value)'),source.indexOf("matchMedia('(prefers-reduced-motion",source.indexOf('function setReducedMotion(value)')));
 const state={reduceMotion:false,controls:{enableDamping:true},S:{orbit:true},morph:{active:true,dur:3},flight:{dur:2},ignition:{on:true,dur:9},tweens:[{obj:{value:0},key:'value',to:1}],colorState:{t:.2},DU:{uColT:{value:.2}},timers:[{fn(){state.dataReady=true;}}],document:{body:{classList:{toggle(){}}}},requestScene(){state.requested=true;},setTour(v){state.touring=v;}};
 vm.runInNewContext(logic+';setReducedMotion(true)',state);
 assert.equal(state.dataReady,true);assert.equal(state.timers.length,0);assert.equal(state.tweens.length,0);
 assert.equal(state.controls.enableDamping,false);assert.equal(state.S.orbit,false);assert.equal(state.DU.uColT.value,1);
 assert.equal(state.morph.dur,.001);assert.equal(state.flight.dur,.001);assert.equal(state.ignition.dur,.001);assert.equal(state.requested,true);
});

test('switching between county and state geometry clears incompatible highlight indices',()=>{
 const method=html.slice(html.indexOf('  useLayer(k) {'),html.indexOf('\n  render() {',html.indexOf('  useLayer(k) {')));
 const C=vm.runInNewContext('(class {'+method+'})');
 const view=new C();view.layers={co:{n:3144},st:{n:51}};view.L=view.layers.co;view.hi={kind:'f',i:2000};view.ht={};
 view.useLayer('st');assert.equal(view.L,view.layers.st);assert.equal(view.hi,null);assert.equal(view.ht,null);
 view.useLayer('unknown');assert.equal(view.L,view.layers.st);
});
