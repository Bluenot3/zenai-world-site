import { COMPUTE_CONSENT_VERSION, computeLanes, computePriority, validateComputeInquiry, } from "../lib/compute-intelligence";

export type ComputeBindings = {
 DB?: D1Database;
 COMPUTE_INTAKE_ENABLED?: string;
 COMPUTE_OWNER_USER_IDS?: string;
 COMPUTE_NOTIFICATIONS_ENABLED?: string;
 RESEND_API_KEY?: string;
 COMPUTE_NOTIFICATION_FROM?: string;
 COMPUTE_NOTIFY_TO?: string;
};
class IntakeBodyError extends Error { constructor(public status:number, message:string){super(message);} }
const PREFIX = "/api/compute-intelligence";
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff", "Vary":"Origin" } });
const previewHost = (request: Request) => ["terminal.local","localhost","127.0.0.1"].includes(new URL(request.url).hostname);
const testing = (request: Request) => previewHost(request);
const enabled = (request: Request, env: ComputeBindings) => previewHost(request) || (env.COMPUTE_INTAKE_ENABLED === "true" && (env.COMPUTE_OWNER_USER_IDS || "").split(",").some(id=>id.trim()));
const digest = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map(byte=>byte.toString(16).padStart(2,"0")).join("");
const visitorHash = (request: Request) => digest(`zen-compute:${request.headers.get("cf-connecting-ip") || "local-or-unknown"}`);
const sameOrigin = (request: Request) => request.headers.get("origin") === new URL(request.url).origin && request.headers.get("sec-fetch-site") !== "cross-site";
const escape = (text: string) => text.replace(/[&<>"']/g, char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!));

export function computeOwnerAccess(request: Request, env: ComputeBindings) {
 const id = request.headers.get("oai-authenticated-user-id");
 if (!id) return 401;
 const owners = (env.COMPUTE_OWNER_USER_IDS || "").split(",").map(value=>value.trim()).filter(Boolean);
 if (!owners.length) return 503;
 return owners.includes(id) ? 200 : 403;
}
async function rateLimit(db: D1Database, key: string, max: number, windowMs: number) {
 const now=Date.now(), bucket=`${key}:${Math.floor(now/windowMs)}`;
 const row = await db.prepare("INSERT INTO compute_rate_buckets(id,attempts,expires_at) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 RETURNING attempts").bind(bucket,now+windowMs*2).first<{attempts:number}>();
 return Boolean(row && row.attempts <= max);
}
async function boundedJson(request: Request) {
 if (Number(request.headers.get("content-length") || 0) > 20_000) throw new IntakeBodyError(413,"The request is too large. Shorten the project description.");
 if (!request.body) throw new IntakeBodyError(400,"A JSON request body is required.");
 const reader=request.body.getReader(); let length=0; const chunks:Uint8Array[]=[];
 while (true) { const {done,value}=await reader.read(); if (done) break; length += value.byteLength; if (length>20_000) { await reader.cancel(); throw new IntakeBodyError(413,"The request is too large. Shorten the project description."); } chunks.push(value); }
 const bytes=new Uint8Array(length);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 try { const value=JSON.parse(new TextDecoder().decode(bytes)); if(!value||typeof value!=="object"||Array.isArray(value))throw new Error(); return value as Record<string,unknown>; } catch {throw new IntakeBodyError(400,"The request body must be a JSON object.");}
}
type Receipt = { id:string; reference:string; created_at:string; is_test:number; notification_status:string; payload_hash:string };
const receipt = (row:Receipt, duplicate=false) => json({ok:true,reference:row.reference,createdAt:row.created_at,isTest:Boolean(row.is_test),duplicate,notificationStatus:row.notification_status,arsenalSyncStatus:"pending",message:"Your inquiry has been received by ZEN AI Co. Our team will review the information and contact you regarding the appropriate next step."},duplicate?200:201);

async function deliverNotifications(env: ComputeBindings, id: string) {
 const db=env.DB!;
 const lead=await db.prepare("SELECT id,reference,email,company,category,payload_json,created_at,is_test FROM compute_inquiries WHERE id=?").bind(id).first<{id:string;reference:string;email:string;company:string;category:string;payload_json:string;created_at:string;is_test:number}>();
 if(!lead)return;
 const now=new Date().toISOString();
 const configured=env.COMPUTE_NOTIFICATIONS_ENABLED === "true" && env.RESEND_API_KEY && env.COMPUTE_NOTIFICATION_FROM && env.COMPUTE_NOTIFY_TO;
 if(lead.is_test || !configured) {
  const status=lead.is_test?"test_suppressed":"not_configured";
  await db.batch([db.prepare("UPDATE compute_notification_outbox SET status=?,updated_at=? WHERE inquiry_id=? AND status!='provider_accepted'").bind(status,now,id),db.prepare("UPDATE compute_inquiries SET notification_status=? WHERE id=?").bind(status,id)]);return;
 }
 for(const channel of ["internal","acknowledgment"]) {
  const outboxId=`${id}:${channel}`;
  // Resend retains idempotency keys for 24 hours. Older ambiguous attempts
  // require human review rather than risking a repeated acknowledgment.
  const pastSafeRetryWindow=Date.now()-new Date(lead.created_at).getTime()>23*3_600_000;
  if(pastSafeRetryWindow)await db.prepare("UPDATE compute_notification_outbox SET status='needs_review',last_error='Provider retry window elapsed',updated_at=? WHERE id=? AND attempts>0 AND status IN ('failed','sending')").bind(now,outboxId).run();
  const claim=await db.prepare("UPDATE compute_notification_outbox SET status='sending',attempts=attempts+1,updated_at=? WHERE id=? AND (status IN ('pending','failed','not_configured') OR (status='sending' AND updated_at<?)) RETURNING id").bind(now,outboxId,new Date(Date.now()-15*60_000).toISOString()).first();
  if(!claim)continue;
  try {
   const internal=channel==="internal";
   const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,"Content-Type":"application/json","Idempotency-Key":`compute-${outboxId}`},signal:AbortSignal.timeout(8_000),body:JSON.stringify({from:env.COMPUTE_NOTIFICATION_FROM,to:[internal?env.COMPUTE_NOTIFY_TO:lead.email],subject:internal?`Compute inquiry ${lead.reference} · ${lead.company}`:`ZEN Compute Intelligence · ${lead.reference}`,html:internal?`<h1>New Compute Intelligence inquiry</h1><p>Reference: ${escape(lead.reference)}</p><p>Company: ${escape(lead.company)}</p><p>Category: ${escape(lead.category)}</p><p>Open your protected request register for details. This is an inquiry, not a confirmed engagement.</p>`:`<p>Your inquiry has been received by ZEN AI Co. Our team will review the information and contact you regarding the appropriate next step.</p><p>Reference: <strong>${escape(lead.reference)}</strong></p><p>This acknowledgment does not confirm an assessment booking, pricing, a partnership, or any commercial commitment.</p>`})});
   const body=await response.json() as {id?:string};
   if(!response.ok || !body.id)throw new Error(`provider_${response.status}`);
   await db.prepare("UPDATE compute_notification_outbox SET status='provider_accepted',provider_id=?,last_error=NULL,updated_at=? WHERE id=?").bind(body.id,new Date().toISOString(),outboxId).run();
  } catch { await db.prepare("UPDATE compute_notification_outbox SET status='failed',last_error='Delivery could not be verified',updated_at=? WHERE id=?").bind(new Date().toISOString(),outboxId).run(); }
 }
 const rows=await db.prepare("SELECT status FROM compute_notification_outbox WHERE inquiry_id=?").bind(id).all<{status:string}>();
 const status=rows.results.length===2&&rows.results.every(row=>row.status==="provider_accepted")?"provider_accepted":rows.results.some(row=>row.status==="needs_review")?"needs_review":rows.results.some(row=>row.status==="failed")?"failed":"pending";
 await db.prepare("UPDATE compute_inquiries SET notification_status=? WHERE id=?").bind(status,id).run();
}

export async function handleComputeIntake(request: Request, env: ComputeBindings, ctx: Pick<ExecutionContext,"waitUntil">): Promise<Response | null> {
 const url=new URL(request.url);if(!url.pathname.startsWith(PREFIX))return null;
 const path=url.pathname.slice(PREFIX.length);
 if(path==="/health" && request.method==="GET") return json({accepting:enabled(request,env)&&Boolean(env.DB),isTest:testing(request),notificationsConfigured:Boolean(env.COMPUTE_NOTIFICATIONS_ENABLED==="true"&&env.RESEND_API_KEY&&env.COMPUTE_NOTIFICATION_FROM&&env.COMPUTE_NOTIFY_TO)});
 if(!["/challenge","/inquiries","/retry-notifications"].includes(path))return json({error:"Not found."},404);
 try {
  if(path==="/inquiries" && request.method==="GET") {
   const access=computeOwnerAccess(request,env);if(access!==200)return json({error:access===401?"Sign in with ChatGPT to continue.":access===503?"Owner authorization is not configured.":"Owner access required."},access);
   if(!env.DB)return json({error:"Request storage is not configured."},503);
   const testFilter=url.searchParams.get("tests")==="1"?"":"WHERE is_test=0";
   const rows=await env.DB.prepare(`SELECT reference,created_at,category,full_name,email,company,payload_json,consent_version,status,priority,priority_reason,follow_up_status,arsenal_sync_status,notification_status,is_test FROM compute_inquiries ${testFilter} ORDER BY created_at DESC LIMIT 100`).all();
   const response=json({items:rows.results});if(url.searchParams.get("format")==="json")response.headers.set("Content-Disposition",'attachment; filename="zen-compute-inquiries.json"');return response;
  }
  if(path==="/retry-notifications" && request.method==="POST") {
   const access=computeOwnerAccess(request,env);if(access!==200)return json({error:"Owner access required."},access);
   if(!sameOrigin(request))return json({error:"This request must come from this website."},403);
   if(!env.DB)return json({error:"Request storage is not configured."},503);
   const body=await boundedJson(request);if(typeof body.reference!=="string")return json({error:"A reference is required."},400);
   const row=await env.DB.prepare("SELECT id FROM compute_inquiries WHERE reference=?").bind(body.reference).first<{id:string}>();if(!row)return json({error:"Request not found."},404);
   ctx.waitUntil(deliverNotifications(env,row.id));return json({queued:true},202);
  }
  if(!enabled(request,env))return json({error:"Assessment intake is not open yet. Contact ZEN to discuss availability."},503);
  const db=env.DB;if(!db)return json({error:"Request storage is not configured. Nothing has been submitted."},503);
  const visitor=await visitorHash(request);
  if(path==="/challenge" && request.method==="GET") {
   if(request.headers.get("sec-fetch-site")==="cross-site")return json({error:"Use the assessment form on this website."},403);
   if(!await rateLimit(db,`challenge:${visitor}`,30,3_600_000))return json({error:"Too many form attempts. Please try again later."},429);
   const now=Date.now(),id=crypto.randomUUID();
   await db.prepare("INSERT INTO compute_intake_challenges(id,visitor_hash,created_at,expires_at) VALUES (?,?,?,?)").bind(id,visitor,now,now+30*60_000).run();
   ctx.waitUntil(db.batch([db.prepare("DELETE FROM compute_intake_challenges WHERE expires_at<?").bind(now),db.prepare("DELETE FROM compute_rate_buckets WHERE expires_at<?").bind(now)]));
   return json({challenge:id,isTest:testing(request)});
  }
  if(path!=="/inquiries" || request.method!=="POST")return json({error:"Method not allowed."},405);
  if(!sameOrigin(request))return json({error:"This request must come from this website."},403);
  if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"Use JSON for this request."},415);
  const raw=await boundedJson(request);
  if(typeof raw.websiteTrap==="string" && raw.websiteTrap.trim())return json({error:"The request could not be accepted."},400);
  const clientKey=typeof raw.clientKey==="string"?raw.clientKey:"";
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clientKey))return json({error:"Reload the form to create a request reference."},400);
  const {data,errors}=validateComputeInquiry(raw.inquiry);
  if(Object.keys(errors).length)return json({error:"Please review the highlighted fields.",errors},422);
  const payload=JSON.stringify(data),hash=await digest(payload);
  const previous=await db.prepare("SELECT id,reference,created_at,is_test,notification_status,payload_hash FROM compute_inquiries WHERE client_key=?").bind(clientKey).first<Receipt>();
  if(previous)return previous.payload_hash===hash?receipt(previous,true):json({error:"This request key was already used. Start a new request to change its details."},409);
  const duplicate=await db.prepare("SELECT id,reference,created_at,is_test,notification_status,payload_hash FROM compute_inquiries WHERE payload_hash=? AND created_at>? AND is_test=? ORDER BY created_at DESC LIMIT 1").bind(hash,new Date(Date.now()-30*60_000).toISOString(),testing(request)?1:0).first<Receipt>();
  if(duplicate)return receipt(duplicate,true);
  if(!await rateLimit(db,`submit:${visitor}`,5,3_600_000))return json({error:"Too many requests. Please try again later."},429);
  const challenge=typeof raw.challenge==="string"?raw.challenge:"";
  const token=await db.prepare("SELECT id,created_at,expires_at,visitor_hash FROM compute_intake_challenges WHERE id=?").bind(challenge).first<{id:string;created_at:number;expires_at:number;visitor_hash:string}>();
  if(!token || token.visitor_hash!==visitor || token.expires_at<Date.now() || Date.now()-token.created_at<3_000)return json({error:"Your form session expired or was submitted too quickly. Please refresh the form session and try again.",refreshChallenge:true},409);
  const id=crypto.randomUUID(),reference=`ZCI-${new Date().getUTCFullYear()}-${id.replaceAll("-","").slice(0,12).toUpperCase()}`,created=new Date().toISOString(),isTest=testing(request)?1:0;
  const lanes=computeLanes(data);const category=[lanes.cost?"compute_recovery":"",lanes.infrastructure?"infrastructure_intelligence":"",lanes.partner?"partnership":""].filter(Boolean).join("+")||"general_inquiry";
  const priority=computePriority(data),notification=isTest?"test_suppressed":"pending";
  const stored=JSON.stringify({...data,consent:{...data.consent,version:COMPUTE_CONSENT_VERSION,recordedAt:created},assumptionsKind:data.assumptions?"visitor_selected_illustrative_example":undefined});
  // Lead and outbox are committed in one D1 transaction. The conditional
  // insert also prevents two simultaneous identical payloads creating leads.
  const inserted=await db.batch([
   db.prepare("INSERT OR IGNORE INTO compute_inquiries(id,reference,client_key,challenge_id,payload_hash,created_at,source_page,category,full_name,email,company,payload_json,consent_version,status,priority,priority_reason,follow_up_status,arsenal_sync_status,notification_status,is_test) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM compute_inquiries WHERE payload_hash=? AND created_at>? AND is_test=?)").bind(id,reference,clientKey,challenge,hash,created,"/compute-intelligence",category,data.profile.fullName,data.profile.email,data.profile.company,stored,COMPUTE_CONSENT_VERSION,"Received",priority.level,priority.reason,"not_started","pending",notification,isTest,hash,new Date(Date.now()-30*60_000).toISOString(),isTest),
   ...["internal","acknowledgment"].map(channel=>db.prepare("INSERT OR IGNORE INTO compute_notification_outbox(id,inquiry_id,channel,status,attempts,updated_at) SELECT ?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM compute_inquiries WHERE id=?)").bind(`${id}:${channel}`,id,channel,isTest?"test_suppressed":"pending",0,created,id)),
  ]);
  if(inserted[0].meta.changes!==1) {
   const repeated=await db.prepare("SELECT id,reference,created_at,is_test,notification_status,payload_hash FROM compute_inquiries WHERE client_key=? OR (payload_hash=? AND created_at>? AND is_test=?) ORDER BY created_at DESC LIMIT 1").bind(clientKey,hash,new Date(Date.now()-30*60_000).toISOString(),isTest).first<Receipt>();
   if(repeated?.payload_hash===hash)return receipt(repeated,true);
   return json({error:"This form session has already been used. Refresh the form session to start another inquiry.",refreshChallenge:true},409);
  }
  const readback=await db.prepare("SELECT id,reference,created_at,is_test,notification_status,payload_hash FROM compute_inquiries WHERE id=?").bind(id).first<Receipt>();
  if(!readback)return json({error:"Storage confirmation was unavailable. Retry this same request; do not start a second one."},503);
  ctx.waitUntil(deliverNotifications(env,id).catch(()=>{}));
  return receipt(readback);
 } catch (reason) { if(reason instanceof IntakeBodyError)return json({error:reason.message},reason.status); return json({error:"Your request could not be confirmed. Please retry using the same form. No receipt has been issued."},503); }
}
