export const COMPUTE_CONSENT_VERSION = "compute-inquiry-2026-10-25-v1";
export const COMPUTE_OBJECTIVES = [
  ["cost", "Reduce AI infrastructure costs"], ["inference", "Optimize model/inference spending"], ["utilization", "Improve GPU utilization"],
  ["monetize", "Sell or monetize underutilized compute"], ["stranded", "Explore stranded infrastructure opportunities"], ["partners", "Find infrastructure partners"],
  ["enterprise", "Discuss an enterprise partnership"], ["other", "Other"],
] as const;
export const SPEND_RANGES = ["Under $5,000", "$5,000–$25,000", "$25,000–$100,000", "$100,000–$500,000", "Over $500,000", "Prefer not to disclose"] as const;
export const COMPUTE_STATUSES = ["Received", "Under review", "Qualified", "Discovery requested", "Assessment proposed", "Customer", "Closed"] as const;
export type ComputeObjective = typeof COMPUTE_OBJECTIVES[number][0];
export type ComputeInquiry = {
  mode: "assessment" | "partnership";
  profile: { fullName: string; email: string; company: string; website: string; organization: string; responsibility: string; phone: string; region: string };
  objectives: ComputeObjective[];
  qualification: { spend: string; provider: string; challenge: string; production: string; timeline: string; assetType: string; operational: string; location: string; bottleneck: string; relationship: string; outcome: string };
  partner: { category: string; expertise: string; region: string; offering: string; commercial: string; relationship: string };
  brief: { description: string; contactMethod: string; consultation: string };
  consent: { contact: boolean; marketing: boolean };
  assumptions?: { monthlySpend: number; optimizationPercent: number; horizonMonths: number };
};
export function emptyComputeInquiry(mode: ComputeInquiry["mode"] = "assessment"): ComputeInquiry {
  return { mode, profile: { fullName:"",email:"",company:"",website:"",organization:"",responsibility:"",phone:"",region:"" }, objectives: mode === "partnership" ? ["enterprise"] : [], qualification: { spend:"",provider:"",challenge:"",production:"",timeline:"",assetType:"",operational:"",location:"",bottleneck:"",relationship:"",outcome:"" }, partner: { category:"",expertise:"",region:"",offering:"",commercial:"",relationship:"" }, brief:{description:"",contactMethod:"Email",consultation:""}, consent:{contact:false,marketing:false} };
}
export function computeLanes(input: Pick<ComputeInquiry,"mode"|"objectives">) {
  return { cost: input.objectives.some(value => ["cost","inference","utilization"].includes(value)), infrastructure: input.objectives.some(value => ["monetize","stranded","partners"].includes(value)), partner: input.mode === "partnership" || input.objectives.includes("enterprise") };
}
export function computeEconomics(monthlySpend: number, optimizationPercent: number, horizonMonths: number) {
  const spend = Number.isFinite(monthlySpend) ? Math.max(0, Math.min(monthlySpend, 10_000_000)) : 0;
  const percent = Number.isFinite(optimizationPercent) ? Math.max(0, Math.min(optimizationPercent, 60)) : 0;
  const months = Number.isFinite(horizonMonths) ? Math.max(1, Math.min(Math.round(horizonMonths), 36)) : 12;
  const monthly = Math.round(spend * percent) / 100;
  return { monthlySpend: spend, optimizationPercent: percent, horizonMonths: months, monthly, annual: monthly * 12, horizon: monthly * months };
}
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string,unknown> : {};
const text = (value: unknown, max = 200) => typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max) : "";
export function validateComputeInquiry(value: unknown): { data: ComputeInquiry; errors: Record<string,string> } {
  const raw = record(value); const data = emptyComputeInquiry(raw.mode === "partnership" ? "partnership" : "assessment"); const errors: Record<string,string> = {};
  for (const group of ["profile","qualification","partner","brief"] as const) {
    const source = record(raw[group]);
    for (const key of Object.keys(data[group])) (data[group] as Record<string,string>)[key] = text(source[key], group === "brief" ? 3000 : ["challenge","bottleneck","outcome","expertise","offering","commercial"].includes(key) ? 1000 : 200);
  }
  data.profile.email = data.profile.email.toLowerCase();
  const allowed = new Set<string>(COMPUTE_OBJECTIVES.map(([key])=>key));
  data.objectives = Array.isArray(raw.objectives) ? [...new Set(raw.objectives.filter((item): item is ComputeObjective => typeof item === "string" && allowed.has(item)))] : [];
  const consent = record(raw.consent); data.consent = { contact: consent.contact === true, marketing: consent.marketing === true };
  const need = (path: string, val: string, label: string) => { if (!val) errors[path] = `${label} is required.`; };
  for (const [key,label] of [["fullName","Full name"],["email","Business email"],["company","Company name"],["website","Company website"],["organization","Organization type"],["responsibility","Job title or responsibility"]] as const) need(`profile.${key}`,data.profile[key],label);
  if (data.profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.profile.email)) errors["profile.email"] = "Enter a valid business email address.";
  try { const url = new URL(data.profile.website); if (!/^https?:$/.test(url.protocol) || url.username || url.password || !url.hostname.includes(".")) throw new Error(); data.profile.website = url.toString(); } catch { errors["profile.website"] = "Use a full website address, such as https://company.com."; }
  if (!data.objectives.length) errors.objectives = "Select at least one business objective.";
  const lanes = computeLanes(data);
  const q = data.qualification;
  if (lanes.cost) {
    if (!(SPEND_RANGES as readonly string[]).includes(q.spend)) errors["qualification.spend"] = "Select an approximate monthly spending range.";
    need("qualification.provider",q.provider,"Primary provider"); need("qualification.challenge",q.challenge,"Primary operational challenge");
    if (!["Yes","Pilot / pre-production","No"].includes(q.production)) errors["qualification.production"] = "Select your production workload status.";
    need("qualification.timeline",q.timeline,"Desired timeline");
  }
  if (lanes.infrastructure) for (const [key,label] of [["assetType","Asset type"],["operational","Capacity status"],["location","General location"],["bottleneck","Primary bottleneck"],["relationship","Your relationship to the infrastructure"],["outcome","Desired outcome"]] as const) need(`qualification.${key}`,q[key],label);
  if (lanes.partner) for (const [key,label] of [["category","Partner category"],["expertise","Expertise"],["region","Region served"],["offering","Capacity or service offering"],["relationship","Preferred relationship"]] as const) need(`partner.${key}`,data.partner[key],label);
  if (data.objectives.includes("other")) need("brief.description",data.brief.description,"A short project description");
  if (!["Email","Phone","Video consultation"].includes(data.brief.contactMethod)) errors["brief.contactMethod"] = "Choose a preferred contact method.";
  if (data.brief.contactMethod === "Phone" && !data.profile.phone) errors["profile.phone"] = "Add a phone number or choose email contact.";
  if (!data.consent.contact) errors["consent.contact"] = "Please agree to be contacted about this inquiry.";
  const assumptions = record(raw.assumptions);
  if (Object.keys(assumptions).length) {
    const monthly = Number(assumptions.monthlySpend), percent = Number(assumptions.optimizationPercent), months = Number(assumptions.horizonMonths);
    if ([monthly,percent,months].every(Number.isFinite) && monthly >= 0 && monthly <= 10_000_000 && percent >= 0 && percent <= 60 && months >= 1 && months <= 36) {
      data.assumptions = { monthlySpend:monthly, optimizationPercent:percent, horizonMonths:Math.round(months) };
    } else errors.assumptions = "The example economics inputs are outside the supported range.";
  }
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bsk-[a-z0-9]{20,}|\bAKIA[A-Z0-9]{16}\b/i.test(JSON.stringify(data))) errors.brief = "Remove access keys or private credentials before submitting.";
  return { data, errors };
}
export function computePriority(data: ComputeInquiry) {
  const disclosed = ["$25,000–$100,000","$100,000–$500,000","Over $500,000"].includes(data.qualification.spend);
  return { level: disclosed && data.qualification.production === "Yes" ? "prompt_review" : "standard", reason: disclosed ? "Internal heuristic: disclosed monthly spend and workload status; not verified purchase intent." : "Internal heuristic: standard review based on disclosed information; not verified purchase intent." };
}
