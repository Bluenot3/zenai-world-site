import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

// Exercise the actual handler and its SQL against durable SQLite. Browser QA
// separately verifies the managed preview's native D1 binding.
function loadModule(source, imports={}) {
 const context=vm.createContext({exports:{},require:name=>{if(name in imports)return imports[name];throw new Error(`Unexpected import ${name}`);},Request,Response,Headers,URL,crypto,TextEncoder,TextDecoder,AbortSignal,fetch:(...args)=>globalThis.fetch(...args)});
 vm.runInContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
 return context.exports;
}
const logic=loadModule(await readFile(new URL('../lib/compute-intelligence.ts',import.meta.url),'utf8'));
const {handleComputeIntake}=loadModule(await readFile(new URL('../worker/compute-intake.ts',import.meta.url),'utf8'),{'../lib/compute-intelligence':logic});
const migration=await readFile(new URL('../drizzle/0000_gigantic_machine_man.sql',import.meta.url),'utf8');
class LocalD1 {
 constructor(path){this.path=path;this.sqlite=new DatabaseSync(path);this.sqlite.exec('PRAGMA foreign_keys=ON');}
 prepare(sql){const database=this;return {sql,values:[],bind(...values){return {...this,values};},async first(){return database.sqlite.prepare(sql).get(...this.values)||null;},async all(){return {results:database.sqlite.prepare(sql).all(...this.values),success:true};},async run(){return this.execute();},execute(){const result=database.sqlite.prepare(sql).run(...this.values);return {success:true,meta:{changes:Number(result.changes)}};}};}
 async batch(statements){this.sqlite.exec('BEGIN IMMEDIATE');try{const results=statements.map(statement=>{if(this.rejectOutbox&&statement.sql.startsWith('INSERT OR IGNORE INTO compute_notification_outbox'))throw new Error('Injected outbox write failure');return statement.execute();});this.sqlite.exec('COMMIT');return results;}catch(error){this.sqlite.exec('ROLLBACK');throw error;}}
 close(){this.sqlite.close();}
}
async function setup(t){const directory=await mkdtemp(join(tmpdir(),'zen-compute-'));const db=new LocalD1(join(directory,'intake.sqlite'));db.sqlite.exec(migration.replaceAll('--> statement-breakpoint',''));t.after(async()=>{try{db.close();}catch{}await rm(directory,{recursive:true,force:true});});return db;}
const base='http://localhost:4173';
async function call(db,path,options={},extraEnv={}){const work=[];const origin=options.origin||base;const {origin:ignored,...requestOptions}=options;const response=await handleComputeIntake(new Request(`${origin}/api/compute-intelligence${path}`,requestOptions),{DB:db,...extraEnv},{waitUntil:promise=>work.push(promise)});await Promise.allSettled(work);return {response,body:await response.json()};}
function inquiry(objectives=['cost']){const value=logic.emptyComputeInquiry();Object.assign(value.profile,{fullName:'TEST Compute Inquiry',email:'compute-test@example.com',company:'TEST — do not follow up',website:'https://example.com',organization:'AI startup / application developer',responsibility:'Test engineer'});value.objectives=objectives;Object.assign(value.qualification,{spend:'$25,000–$100,000',provider:'Example provider',challenge:'Test workflow only',production:'Yes',timeline:'Within 1 month'});value.consent.contact=true;return value;}
async function token(db,origin=base){const value=await call(db,'/challenge',{origin});assert.equal(value.response.status,200);db.sqlite.prepare('UPDATE compute_intake_challenges SET created_at=created_at-5000 WHERE id=?').run(value.body.challenge);return value.body.challenge;}
async function submit(db,value=inquiry(),overrides={},env={},origin=base){const body={inquiry:value,clientKey:crypto.randomUUID(),challenge:await token(db,origin),websiteTrap:'',...overrides};return {...await call(db,'/inquiries',{origin,method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)},env),requestBody:body};}
const count=db=>Number(db.sqlite.prepare('SELECT count(*) AS count FROM compute_inquiries').get().count);

test('calculator examples, zero, boundaries, and non-finite input remain honest',()=>{
 const result=logic.computeEconomics(25000,12,12);assert.equal(result.monthly,3000);assert.equal(result.annual,36000);assert.equal(result.horizon,36000);
 assert.equal(logic.computeEconomics(15000,20,6).horizon,18000);assert.equal(logic.computeEconomics(0,50,36).annual,0);
 assert.equal(logic.computeEconomics(1234.56,7,3).monthly,86.42);assert.equal(logic.computeEconomics(-1,99,100).monthly,0);
 const extreme=logic.computeEconomics(20_000_000,100,48);assert.equal(extreme.monthly,6_000_000);assert.equal(extreme.horizonMonths,36);
 assert.equal(logic.computeEconomics(NaN,Infinity,NaN).monthly,0);
});
test('qualification requires the selected lane, consent, and safe website; marketing stays optional',()=>{
 assert.equal(Object.keys(logic.validateComputeInquiry(inquiry()).errors).length,0);
 const infrastructure=inquiry(['stranded']);let errors=logic.validateComputeInquiry(infrastructure).errors;for(const key of ['assetType','operational','location','bottleneck','relationship','outcome'])assert.ok(errors[`qualification.${key}`]);assert.ok(!errors['qualification.provider']);
 const partner=inquiry(['enterprise']);errors=logic.validateComputeInquiry(partner).errors;for(const key of ['category','expertise','region','offering','relationship'])assert.ok(errors[`partner.${key}`]);
 const bad=inquiry(['other']);bad.profile.website='javascript:alert(1)';bad.consent.contact=false;errors=logic.validateComputeInquiry(bad).errors;assert.ok(errors['profile.website']);assert.ok(errors['consent.contact']);assert.ok(errors['brief.description']);
 bad.brief.description='sk-'+ 'a'.repeat(30);assert.ok(logic.validateComputeInquiry(bad).errors.brief);
});
test('confirmed receipt survives database close and reopen with consent and a two-message outbox',async t=>{
 const db=await setup(t);const result=await submit(db);assert.equal(result.response.status,201);assert.equal(result.body.isTest,true);assert.match(result.body.reference,/^ZCI-\d{4}-[A-F0-9]{12}$/);
 const path=db.path;db.close();db.sqlite=new DatabaseSync(path);const row=db.sqlite.prepare('SELECT * FROM compute_inquiries WHERE reference=?').get(result.body.reference);assert.equal(row.status,'Received');assert.equal(row.is_test,1);assert.equal(row.priority,'prompt_review');assert.equal(row.arsenal_sync_status,'pending');assert.equal(row.notification_status,'test_suppressed');
 const payload=JSON.parse(row.payload_json);assert.equal(payload.consent.contact,true);assert.equal(payload.consent.marketing,false);assert.equal(payload.consent.version,logic.COMPUTE_CONSENT_VERSION);assert.ok(payload.consent.recordedAt);assert.equal(db.sqlite.prepare('SELECT count(*) AS count FROM compute_notification_outbox').get().count,2);
});
test('simultaneous identical requests share one durable receipt and notification pair',async t=>{
 const db=await setup(t);const challenge=await token(db);const payload={inquiry:inquiry(),clientKey:crypto.randomUUID(),challenge};const post=()=>call(db,'/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const results=await Promise.all([post(),post()]);assert.deepEqual(results.map(r=>r.response.status).sort(),[200,201]);assert.equal(results[0].body.reference,results[1].body.reference);assert.equal(count(db),1);
 const duplicate=await submit(db);assert.equal(duplicate.body.reference,results[0].body.reference);assert.equal(duplicate.body.duplicate,true);assert.equal(count(db),1);
 const changed=inquiry();changed.profile.company='A different TEST';const conflict=await submit(db,changed,{clientKey:payload.clientKey});assert.equal(conflict.response.status,409);assert.equal(count(db),1);
});
test('simultaneous requests with different client keys still deduplicate identical payloads',async t=>{
 const db=await setup(t);const challenges=[await token(db),await token(db)];const results=await Promise.all(challenges.map(challenge=>call(db,'/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({inquiry:inquiry(),clientKey:crypto.randomUUID(),challenge})})));
 assert.deepEqual(results.map(r=>r.response.status).sort(),[200,201]);assert.equal(count(db),1);assert.equal(results[0].body.reference,results[1].body.reference);
});
test('storage or queue failure never returns a success receipt and commits no partial lead',async t=>{
 const db=await setup(t);db.rejectOutbox=true;const result=await submit(db);assert.equal(result.response.status,503);assert.equal(result.body.ok,undefined);assert.equal(result.body.reference,undefined);assert.equal(count(db),0);
 const unavailable=await call(undefined,'/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:'{}'});assert.equal(unavailable.response.status,503);assert.equal(unavailable.body.ok,undefined);
});
test('validation, honeypot, cross-origin, malformed and oversized bodies cannot store a lead',async t=>{
 const db=await setup(t);const bad=inquiry();bad.profile.email='invalid';assert.equal((await submit(db,bad)).response.status,422);
 assert.equal((await submit(db,inquiry(),{websiteTrap:'bot'})).response.status,400);
 const cross=await call(db,'/inquiries',{method:'POST',headers:{Origin:'https://other.example','Content-Type':'application/json'},body:'{}'});assert.equal(cross.response.status,403);
 for(const [body,status] of [['null',400],['{',400],['x'.repeat(20001),413]]){assert.equal((await call(db,'/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body})).response.status,status);}
 assert.equal(count(db),0);
});
test('too-fast, expired, visitor-mismatched and reused form sessions fail safely',async t=>{
 const db=await setup(t);const challenge=(await call(db,'/challenge')).body.challenge;const payload={inquiry:inquiry(),clientKey:crypto.randomUUID(),challenge};const post=(headers={})=>call(db,'/inquiries',{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...headers},body:JSON.stringify(payload)});
 assert.equal((await post()).response.status,409);db.sqlite.prepare('UPDATE compute_intake_challenges SET created_at=created_at-5000').run();assert.equal((await post({'cf-connecting-ip':'203.0.113.2'})).response.status,409);
 db.sqlite.prepare('UPDATE compute_intake_challenges SET expires_at=0').run();assert.equal((await post()).response.status,409);assert.equal(count(db),0);
});
test('rate limits persist across handler calls',async t=>{
 const db=await setup(t);let last;for(let i=0;i<31;i++)last=await call(db,'/challenge');assert.equal(last.response.status,429);
});
test('owner authorization rejects anonymous and other identities; test records are hidden by default',async t=>{
 const db=await setup(t);await submit(db);const owner={COMPUTE_OWNER_USER_IDS:'allowed-owner'};
 assert.equal((await call(db,'/inquiries')).response.status,401);assert.equal((await call(db,'/inquiries',{headers:{'oai-authenticated-user-id':'someone'}},owner)).response.status,403);
 assert.equal((await call(db,'/inquiries',{headers:{'oai-authenticated-user-id':'someone'}})).response.status,503);
 const hidden=await call(db,'/inquiries',{headers:{'oai-authenticated-user-id':'allowed-owner'}},owner);assert.equal(hidden.body.items.length,0);
 const visible=await call(db,'/inquiries?tests=1&format=json',{headers:{'oai-authenticated-user-id':'allowed-owner'}},owner);assert.equal(visible.body.items.length,1);assert.match(visible.response.headers.get('content-disposition'),/attachment/);assert.equal(visible.response.headers.get('cache-control'),'no-store');
});
test('production intake starts closed even if storage exists',async t=>{
 const db=await setup(t);const result=await call(db,'/health',{origin:'https://www.zenai.world'});assert.equal(result.body.accepting,false);assert.equal(result.body.isTest,false);
 assert.equal((await call(db,'/challenge',{origin:'https://www.zenai.world'})).response.status,503);
 const noOwner=await call(db,'/health',{origin:'https://www.zenai.world'},{COMPUTE_INTAKE_ENABLED:'true'});assert.equal(noOwner.body.accepting,false);
});
test('test records suppress email even with fully supplied notification configuration',async t=>{
 const db=await setup(t);let calls=0;const original=globalThis.fetch;globalThis.fetch=async()=>{calls++;throw new Error('No external email permitted');};t.after(()=>{globalThis.fetch=original;});
 const env={COMPUTE_NOTIFICATIONS_ENABLED:'true',RESEND_API_KEY:'fake-test-key',COMPUTE_NOTIFICATION_FROM:'test@example.com',COMPUTE_NOTIFY_TO:'test@example.com'};
 assert.equal((await submit(db,inquiry(),{},env)).response.status,201);assert.equal(calls,0);
});
test('configured notification adapter records provider acceptance, deduplicates retries and captures failure without real sends',async t=>{
 const db=await setup(t);const origin='https://www.zenai.world';const env={COMPUTE_INTAKE_ENABLED:'true',COMPUTE_OWNER_USER_IDS:'allowed-owner',COMPUTE_NOTIFICATIONS_ENABLED:'true',RESEND_API_KEY:'fake-test-key',COMPUTE_NOTIFICATION_FROM:'test@example.com',COMPUTE_NOTIFY_TO:'owner@example.com'};
 const original=globalThis.fetch;const requests=[];globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.resend.com/emails');requests.push(options);return Response.json({id:`fake-provider-${requests.length}`});};t.after(()=>{globalThis.fetch=original;});
 // Explicitly age the token through the enabled production-mode test adapter.
 const challengeResult=await call(db,'/challenge',{origin},env);db.sqlite.prepare('UPDATE compute_intake_challenges SET created_at=created_at-5000').run();
 const created=await call(db,'/inquiries',{origin,method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({inquiry:inquiry(),challenge:challengeResult.body.challenge,clientKey:crypto.randomUUID()})},env);assert.equal(created.response.status,201);assert.equal(requests.length,2);assert.ok(requests.every(request=>request.headers['Idempotency-Key']));assert.equal(db.sqlite.prepare('SELECT notification_status FROM compute_inquiries').get().notification_status,'provider_accepted');
 const retry=()=>call(db,'/retry-notifications',{origin,method:'POST',headers:{Origin:origin,'Content-Type':'application/json','oai-authenticated-user-id':'allowed-owner'},body:JSON.stringify({reference:created.body.reference})},env);await retry();assert.equal(requests.length,2);
 db.sqlite.prepare("UPDATE compute_notification_outbox SET status='failed' WHERE channel='acknowledgment'").run();globalThis.fetch=async()=>Response.json({error:'rejected'},{status:500});await retry();assert.equal(db.sqlite.prepare('SELECT notification_status FROM compute_inquiries').get().notification_status,'failed');
 db.sqlite.prepare("UPDATE compute_inquiries SET created_at='2020-01-01T00:00:00.000Z'").run();let unsafeRetry=0;globalThis.fetch=async()=>{unsafeRetry++;throw new Error();};await retry();assert.equal(unsafeRetry,0);assert.equal(db.sqlite.prepare('SELECT notification_status FROM compute_inquiries').get().notification_status,'needs_review');
});
