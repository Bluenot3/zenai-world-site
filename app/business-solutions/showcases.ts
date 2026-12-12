import type { Service } from "../../lib/business-services";

type Stage = [label: string, title: string, detail: string];
export interface Showcase {
  headline: string;
  body: string;
  proofLabel: string;
  proof: string;
  action: string;
  prompt: string;
  steps: [Stage, Stage, Stage];
}

export const showcases: Record<string, Showcase> = {
  "workflow-automation": {
    headline: "Give every exception an owner.",
    body: "We turn the rules your best operator knows by heart into a workflow. ZEN connects intake to the system your team already uses, assigns each exception and records who cleared it.",
    proofLabel: "Pilot test",
    proof: "Replay a duplicate, a missing field and an over-limit request. Your team checks who gets each one and what stops it from going through twice.",
    action: "Plan my workflow",
    prompt: "Ask about one recurring request, monthly volume, systems and approval limits. Draw the current handoffs, then design a pilot with a trigger, required fields, duplicate check, exception owner and escalation deadline. Write three test cases and calculate staff time saved net of review. Flag assumptions.",
    steps: [
      ["Intake", "Invoice 1048 arrives", "A supplier bills $8,450 against a purchase order for $8,000. The invoice number hasn’t appeared before."],
      ["Check", "$450 over the order", "The difference exceeds the $100 tolerance. The workflow pauses payment and attaches both records."],
      ["Route", "Purchasing takes over", "The buyer gets the discrepancy and a due date. A corrected invoice reopens this case instead of creating a second one."],
    ],
  },
  "ai-agents": {
    headline: "Put your best judgment on the next shift.",
    body: "Bring us a task and a few decisions your team got right. We use them to build an Arsenal agent with approved sources, a defined set of tools and clear instructions for when to ask a person.",
    proofLabel: "Before launch",
    proof: "We replay past cases and compare the agent’s answer, evidence and decision to escalate with your team’s original call.",
    action: "Have ZEN build it",
    prompt: "Interview me about the recurring task, approved sources, tools, forbidden actions and review owner. Draft a ready-to-paste Arsenal agent instruction with role, exact output format, citation rules and stop conditions. Include a normal case, a missing-source case and a conflict test with expected results. Give me the sign-in link for the builder.",
    steps: [
      ["Request", "“Can you ship by Friday?”", "A customer asks for 80 units. The sales agent checks the latest inventory sheet and delivery policy."],
      ["Evidence", "64 ready. 16 unconfirmed.", "The warehouse sheet shows 64 available. A purchase order lists another 16 with no arrival date."],
      ["Draft", "A promise sales can keep", "“We can reserve 64 now. Would a split shipment work?” The rep sees both sources and decides whether to send."],
    ],
  },
  "custom-apps": {
    headline: "Capture the job where it happens.",
    body: "A room scan can be the first draft of a moving estimate. We design the screens that let a field team correct what the camera missed, apply pricing rules and hand a quote to the office.",
    proofLabel: "Built by ZEN",
    proof: "For Forward Movers, we built a quoting application around room scans and visual input. Your project starts with the decision your staff needs to make on site.",
    action: "Scope my application",
    prompt: "Ask me about a field task, the device, the person reviewing it and what counts as complete. Write a three-screen app brief covering capture, correction and approval. List the data fields, permissions, integration points, a failure case and a first prototype test with dummy records.",
    steps: [
      ["Capture", "A living room, scanned", "The estimate opens with a sofa, two chairs and a cabinet. The crew can inspect the inventory before pricing."],
      ["Correct", "One item needs two people", "The estimator marks the cabinet as solid oak and adds a flight of stairs. The crew requirement changes."],
      ["Quote", "The office sees the reason", "The draft quote carries the revised item list, access notes and labor allowance together for approval."],
    ],
  },
  "integrations": {
    headline: "Follow a payment all the way home.",
    body: "We trace each transaction from the link a customer clicks to the record finance reconciles. ZEN maps the identifiers, decides which system owns each field and designs a recovery path for missed or repeated events.",
    proofLabel: "Built by ZEN",
    proof: "For Pop-Up Pastries & Treats, we built and tested individual fundraiser links, Stripe checkout and organizer dashboards as one connected system.",
    action: "Map my systems",
    prompt: "Ask about the systems, event, record identifiers and desired reconciliation. Map each field to an owner. Design a test using synthetic events for a successful payment, repeat notification, late refund and unmatched order. Show expected totals after each step and which exceptions need a human.",
    steps: [
      ["Order", "One sale, two identifiers", "A $48 checkout carries a campaign code and an order ID. The organizer needs both to credit the right team."],
      ["Match", "Same payment, sent twice", "Stripe repeats the notification. The integration recognizes the payment ID and keeps one sale on the books."],
      ["Settle", "$36 credited to the team", "A partial refund of $12 adjusts the original $48 sale. Finance can trace the balance back to one order."],
    ],
  },
  "knowledge": {
    headline: "Make every answer easy to challenge.",
    body: "We turn approved manuals into an assistant that shows where its answer came from. ZEN maps document owners, effective dates and access rules, then tests what happens when two policies disagree.",
    proofLabel: "Review standard",
    proof: "Staff can open the supporting passage. If no approved source covers a case, the question goes to the policy owner with the gap identified.",
    action: "Plan my assistant",
    prompt: "Ask about three frequent staff questions, authoritative documents, access limits and the policy owner. Propose a document register and a compact answer template with document, section, effective date, quote and escalation owner. Test it on conflicting revisions and a question the documents cannot answer.",
    steps: [
      ["Ask", "“Can we waive this fee?”", "A customer changed an installation date with 36 hours’ notice. A rep needs to know who can waive the fee."],
      ["Compare", "Two policies disagree", "An archived handbook says 24 hours. The current service guide, section 4, requires 48 hours’ notice."],
      ["Answer", "Manager approval required", "The assistant quotes section 4, links the current revision and sends the waiver request to the service manager."],
    ],
  },
  "reporting": {
    headline: "Walk into the huddle with a call list.",
    body: "An average can hide a location that’s falling behind. We build reports that let a regional leader spot the gap and a site manager open the exact orders, owners and deadlines behind it.",
    proofLabel: "Data check",
    proof: "We reconcile totals to a source export, agree on what counts as overdue and show the last refresh so a stale feed can’t masquerade as a quiet day.",
    action: "Design my dashboard",
    prompt: "Ask about the decision, locations, source exports and refresh interval. Design one executive view and a linked staff queue. Define overdue precisely, calculate it on five synthetic records, include a stale feed warning and show how a manager can reconcile a total to source rows.",
    steps: [
      ["Region", "18 overdue orders", "The morning report shows 18 orders past promise across four branches. One branch accounts for 12."],
      ["Branch", "9 awaiting a call", "Nine of that branch’s orders are ready but still show no customer contact. Three are waiting on a supplier."],
      ["Queue", "Two teams, two lists", "The front desk gets nine calls in age order. Purchasing gets three supplier checks with the original promise dates."],
    ],
  },
  "arsenal": {
    headline: "Turn a good first draft into a repeatable job.",
    body: "Arsenal is ZEN’s workspace for building agents and connecting them to files, tools and workflows. Define the brief once, try it on a small set of records and refine the instructions where the result falls short.",
    proofLabel: "Inside Arsenal",
    proof: "Start with the agent builder. Add source material from Files, then use Flows for a recurring sequence. Tool availability depends on your account.",
    action: "Plan a rollout",
    prompt: "Ask which recurring output I need and what approved inputs I can use. Propose an Arsenal setup with a reusable agent instruction, file list, permitted tools, a manual first run and a follow-up Flow. Give a sample input and acceptance checklist. Mark features that require account verification.",
    steps: [
      ["Define", "A bid review agent", "The team asks for a deadline, required forms and a list of reasons a bid might be rejected."],
      ["Attach", "A notice and an amendment", "The agent compares the original solicitation with an addendum and flags the deadline change with a page reference."],
      ["Review", "A decision packet", "The owner checks the revised due date and a missing attachment before deciding whether to bid."],
    ],
  },
  "business-spaces": {
    headline: "Make the next shift as informed as the last.",
    body: "A Business Space gives a team a shared home in Arsenal. Organize the files people rely on, configure agents for recurring work and set out which decisions belong to the team lead.",
    proofLabel: "First setup",
    proof: "Start with one department, its operating documents and a handoff task. Creating a space requires Arsenal sign-in and access to Business Spaces.",
    action: "Plan a team setup",
    prompt: "Ask about one department, shift changes, recurring tasks and file permissions. Draft an Arsenal Business Space setup sheet with team roles, file owners, one agent instruction and a handoff template. Use a mock shift to show how unfinished work reaches the next owner. Identify access requirements.",
    steps: [
      ["Open", "The morning handoff", "The service team starts with five open installation requests and a shared schedule for the day."],
      ["Assign", "Two visits lack parts", "A handoff agent drafts a summary from the notes. The lead assigns two parts checks to dispatch."],
      ["Close", "The next shift has context", "One part is still missing. The lead leaves the supplier reference, callback time and owner in the space."],
    ],
  },
  "sovereign": {
    headline: "Find out what can stay on the laptop.",
    body: "Sovereign runs compatible models in the browser using WebGPU. We compare the same task on your actual devices, measure response time and check whether a reviewer can use the result.",
    proofLabel: "Model options",
    proof: "Micro uses SmolLM2 360M. Core uses Llama 3.2 1B. Both require a model download. Connected tools can still send data off the device.",
    action: "Check device fit",
    prompt: "Ask for browser, hardware, privacy boundaries and the job. Design a WebGPU compatibility test for Sovereign Micro and Core using a synthetic document. Separate setup downloads, local inference and network tools. Include a scorecard for warm response time, missing facts, memory pressure and reviewer edits.",
    steps: [
      ["Device", "Check the browser first", "The test checks WebGPU availability and usable GPU limits. An unsupported device stops here."],
      ["Run", "One memo, two sizes", "On a compatible laptop, run the same synthetic shift memo through Micro and Core after download."],
      ["Score", "Count the missed details", "Check names, deadlines and amounts against the memo. Prefer the smaller model only if it meets the review standard."],
    ],
  },
  "blueprint": {
    headline: "Decide what’s worth building first.",
    body: "We rank projects by time returned after review, then weigh that capacity against setup and operating costs. You get a pilot plan with a baseline and a clear test for whether to continue.",
    proofLabel: "What you get",
    proof: "A ranked project list, the assumptions behind it and a first pilot with a baseline, owner and a measurable reason to keep going or stop.",
    action: "Request a blueprint",
    prompt: "Ask for monthly volume, active minutes per task, likely review time, labor rate, one-time build cost and monthly running cost. Compare two possible pilots. Show the math for net capacity, monthly value and break-even under conservative and optimistic assumptions. Distinguish capacity from cash savings. Define a stop rule.",
    steps: [
      ["Count", "300 quotes per month", "Each quote takes 12 minutes to prepare. That’s 60 hours a month before any changes."],
      ["Pilot", "Keep the review time", "If drafting falls to 4 minutes and review takes 3 more, the team spends 7 minutes per quote."],
      ["Value", "25 hours of capacity", "Five minutes across 300 quotes returns 25 hours a month. That capacity only turns into savings if costs actually fall."],
    ],
  },
  "compute": {
    headline: "Count usable results, including the retries.",
    body: "A lower price per request can hide expensive rework. In a Compute Intelligence review, we compare model spend, retries, reviewer time and reserved capacity against the work your team accepts.",
    proofLabel: "Preview access",
    proof: "Bring a redacted usage export and a sample of approved outputs. ZEN can confirm which workloads the preview covers before you share operational data.",
    action: "Ask about access",
    prompt: "Ask about two model configurations, billed runs, retries, accepted outputs and reviewer cost. Create a cost-per-accepted-result table for a matched task set. Separate fixed capacity from variable cost. Flag missing data, recommend one routing test and draft a preview inquiry without including logs or keys.",
    steps: [
      ["Batch A", "$60 for 100 drafts", "Reviewers accept 40. At $60 in model spend, each accepted draft costs $1.50 before labor."],
      ["Batch B", "$90 for 100 drafts", "On the same tasks, reviewers accept 90. Each accepted draft costs $1.00 before labor."],
      ["Compare", "50¢ less per accepted draft", "Batch B costs more to run but less per usable draft. Add staff review time before changing the production model."],
    ],
  },
  "white-label": {
    headline: "Give clients a front door that feels like yours.",
    body: "ZEN can turn the process you repeat for every client into a branded portal. We design the client screens alongside the controls your staff needs to manage access, review submissions and resolve issues.",
    proofLabel: "Before rollout",
    proof: "We agree on brand assets, hosting, licensing and support ownership, then test with two sample clients to check that each can only see its own records.",
    action: "Plan my portal",
    prompt: "Ask about the branded client journey, staff roles and information boundaries. Draft a pilot portal spec with client screens, staff controls, brand assets, hosting, licensing and support questions. Include two fictional customers and test that neither can read the other’s files or internal notes.",
    steps: [
      ["Invite", "A branded intake", "A consultancy invites a new client to a portal with its own identity, welcome message and document checklist."],
      ["Review", "One missing file", "The consultant flags an outdated statement. The client sees a replacement request while internal notes stay private."],
      ["Release", "Only the approved report", "A reviewer releases the signed report to that client. A second test account verifies that the report stays out of its view."],
    ],
  },
  "literacy": {
    headline: "Give learners something they can demonstrate.",
    body: "AI Pioneer students ages 11–18 have built and launched cloud-hosted agents on Hugging Face. Vanguard brings practical AI work to adults. We help institutions choose a project, plan supervision and define what learners will show.",
    proofLabel: "Web3 track",
    proof: "A credential exercise can teach learners to check who issued a record, what it proves and which personal details should stay private. Ask about cohort availability.",
    action: "Plan a cohort",
    prompt: "Ask for the age range, cohort size, device access, supervision, session length and desired artifact. Recommend AI Pioneer or Vanguard and draft a sample project plan with a safe data policy, a demo rubric and an optional credential verification exercise. List availability questions for ZEN.",
    steps: [
      ["Design", "A neighborhood guide", "Students choose approved public information about local resources and write a short brief for their guide."],
      ["Test", "A question with no answer", "A peer asks about holiday hours the source never mentions. Students revise the guide to acknowledge the gap."],
      ["Show", "Evidence for the sponsor", "Learners present a working guide, the source list and a before-and-after test that shows what they changed."],
    ],
  },
  "training": {
    headline: "Teach the team to catch a convincing mistake.",
    body: "We build a workshop around a task your staff already owns. Participants compare AI drafts with the source, find a planted error and agree on who can release the finished work.",
    proofLabel: "Takeaway",
    proof: "Each group leaves with a reusable prompt, a review checklist and a practice case a manager can use with the next hire.",
    action: "Design a workshop",
    prompt: "Ask about staff roles, the target task, available time and likely mistakes. Plan a workshop with fictional source notes and a plausible AI draft containing one unapproved promise. Supply an answer key, corrected draft, reusable prompt and a manager’s pass-or-retry rubric.",
    steps: [
      ["Read", "“We’ll try for Tuesday.”", "The sales notes describe a target date. A generated follow-up tells the customer that Tuesday is guaranteed."],
      ["Edit", "Spot the commitment", "The group highlights the unsupported promise and rewrites the sentence to say who will confirm the date."],
      ["Repeat", "A rule the team can reuse", "Before sending, verify every price, date and commitment against the notes. Escalate any missing approval."],
    ],
  },
  "managed-support": {
    headline: "Catch a broken handoff before the backlog grows.",
    body: "We identify the parts of your system that can fail quietly, from a renamed form field to an expired connection. Together we define alert ownership, response windows and the tests a change must pass.",
    proofLabel: "Coverage plan",
    proof: "Choose the workflows to monitor, agree on which fixes need approval and keep a change log with a recovery procedure for each critical connection.",
    action: "Discuss coverage",
    prompt: "Ask which workflow matters most, its normal volume, operating hours, dependencies and escalation owner. Draft a support scope with failure signals, response window options, safe retry rules, a rollback checklist and an acceptance test. Separate requested coverage from confirmed service commitments.",
    steps: [
      ["Detect", "Forms arrive. Jobs don’t.", "The intake inbox shows 12 submissions. The job board shows nine. A reconciliation check flags three missing jobs."],
      ["Repair", "A field name changed", "A new form version renamed the location field. Support updates the mapping and tests it on a copy of the failed data."],
      ["Verify", "12 submissions, 12 jobs", "After approval, only the three missing records are replayed. The team checks for duplicates and logs the fix."],
    ],
  },
};

export function capacityEstimate(values: string[]) {
  const [tasks, before, after] = values.map(Number);
  if (!Number.isSafeInteger(tasks) || values.length !== 3 ||
      values.some(v => !v.trim() || !Number.isFinite(+v) || +v < 0)) return;
  const hours = tasks * (before - after) / 60;
  if (!Number.isFinite(hours)) return;
  if (hours === 0) return "No change in monthly hours";
  const total = Math.abs(hours);
  const amount = total < .01 ? "<0.01" : total.toLocaleString("en-US", {maximumFractionDigits: 2});
  return amount + (amount === "1" ? " hour" : " hours") + (hours > 0 ? " freed per month" : " added per month");
}

export function agentBrief(service: Service, values?: string[]) {
  const page = "https://www.zenai.world/business-solutions#" + service.slug;
  return [
    "Help me evaluate " + service.name + " from ZEN AI Co. (" + page + "). Ask one question at a time and use only non-sensitive examples.",
    values && service.slug === "blueprint" && capacityEstimate(values) &&
      "Working assumptions: " + values[0] + " tasks/month, " + values[1] + " minutes each today, " + values[2] + " minutes including review after the change. Check my estimate of " + capacityEstimate(values) + ".",
    showcases[service.slug].prompt,
    service.resource && "Use this ZEN link for the next step: " + service.resource.href,
    "Finish with a short draft email to huxley@zenai.biz about " + service.name + " covering scope, cost and timing. Do not send it, sign up, upload files or make purchases.",
  ].filter(Boolean).join("\n\n");
}
