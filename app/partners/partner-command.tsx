"use client";

import { useMemo, useState } from "react";
import Image from "../site-image";
import Link from "next/link";
import {
  ArrowUpRight,
  Buildings,
  ChartBar,
  Check,
  FileText,
  FlowArrow,
  GearSix,
  GraduationCap,
  Lightning,
  LockKeyOpen,
  MagnifyingGlass,
  Minus,
  NotePencil,
  Plus,
  Robot,
  SealCheck,
  ShieldCheck,
  Stack,
  User,
} from "@phosphor-icons/react";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const DEAL_ANCHORS = [
  { tag: "YOUTH", name: "AI Pioneer pilot", detail: "30-student program delivery", min: 15000, max: 25000, cadence: "project" },
  { tag: "WORKFORCE", name: "Adult cohort", detail: "10–25 learners", min: 7500, max: 15000, cadence: "project" },
  { tag: "WORKFORCE", name: "Adult cohort", detail: "25–75 learners", min: 18000, max: 40000, cadence: "project" },
  { tag: "AUTOMATION", name: "Single workflow", detail: "Focused implementation sprint", min: 5000, max: 12000, cadence: "project" },
  { tag: "AUTOMATION", name: "Multi-process system", detail: "Connected workflows + controls", min: 15000, max: 35000, cadence: "project" },
  { tag: "ONGOING", name: "Managed retainer", detail: "Monitoring, support + iteration", min: 2000, max: 10000, cadence: "month" },
] as const;

const SERVICE_GROUPS = {
  BUILD: [
    { title: "Smart Business Solutions", body: "Forms, approvals, onboarding, feedback, dashboards, reports, and PDF-to-digital workflow modernization.", charge: "Discovery → pilot → implementation" },
    { title: "Agents + Custom Apps", body: "Cloud-hosted agents, operator tools, portals, integrations, automations, and business-specific applications.", charge: "Scoped build + optional support" },
    { title: "Custom Value Blueprint", body: "A branded, source-backed opportunity map that identifies friction, value hypotheses, and a practical build path.", charge: "Paid assessment or deal-enablement asset" },
  ],
  PLATFORM: [
    { title: "Arsenal", body: "Explore agents, workflows, and business tools. Confirm account access, configuration, and the capabilities required for your project.", charge: "Platform access + implementation" },
    { title: "Business Spaces", body: "Team and operator environments for agents, files, memory, dashboards, shifts, and coordinated business workflows.", charge: "Workspace deployment + services" },
    { title: "Sovereign Local Mode", body: "Browser-local execution inside Arsenal with compatible open models, local caching, an on-device boundary, and optional Mission Mode.", charge: "Access, setup, support + custom workflows" },
  ],
  TRAIN: [
    { title: "AI Pioneer", body: "Deployment-first AI learning for ages 11–18 with live artifacts, portfolio proof, and credentials.", charge: "Cohort license + delivery" },
    { title: "Vanguard + AI Literacy", body: "Practical workforce capability, governance, shared patterns, and artifact-driven training for teams.", charge: "Cohort, workshop, or enterprise program" },
    { title: "Custom Training", body: "Role-specific workshops, train-the-trainer programs, executive sessions, and implementation-linked enablement.", charge: "Program design + delivery" },
  ],
  OPERATE: [
    { title: "Managed Iteration", body: "Monitoring, optimization, workflow updates, support, documentation, and ongoing system improvement.", charge: "Monthly retainer" },
    { title: "White-label Systems", body: "Client-branded environments and custom deployments powered by ZEN infrastructure beneath the experience.", charge: "Build, license + support" },
    { title: "Compute + Integrations", body: "Model usage, third-party services, connectors, hosting, and compute are scoped as separate line items when required.", charge: "Usage or contract-specific" },
  ],
} as const;

type ServiceGroup = keyof typeof SERVICE_GROUPS;
const serviceLinks: Record<string, string> = {
  "Smart Business Solutions": "/business-solutions",
  "Agents + Custom Apps": "/business-solutions#ai-agents",
  "Custom Value Blueprint": "/business-solutions#blueprint",
  "Arsenal": "/business-solutions#arsenal",
  "Business Spaces": "/business-solutions#business-spaces",
  "Sovereign Local Mode": "/business-solutions#sovereign",
  "AI Pioneer": "/programs#pioneer",
  "Vanguard + AI Literacy": "/business-solutions#literacy",
  "Custom Training": "/business-solutions#training",
  "Managed Iteration": "/business-solutions#managed-support",
  "White-label Systems": "/business-solutions#white-label",
  "Compute + Integrations": "/business-solutions#compute",
};

const REWARD_STEPS = [
  { number: "1", title: "Find the fit", text: "Identify the right opportunity and introduce the need.", icon: MagnifyingGlass },
  { number: "2", title: "Define the deal", text: "Collaborate on scope, solution, and commercial terms.", icon: FileText },
  { number: "3", title: "Both sign", text: "ZEN AI Co. and the client sign the agreement.", icon: NotePencil },
  { number: "4", title: "Deal approved", text: "Commission is approved within the 5–10% range.", icon: SealCheck },
  { number: "5", title: "Reward tracked", text: "Your commission is recorded and attributable.", icon: ChartBar },
] as const;

function moneyRange(min: number, max: number) {
  const short = (value: number) => value >= 1000 ? `$${value / 1000}K` : `$${value}`;
  return `${short(min)}–${short(max)}`;
}

function commissionRange(min: number, max: number) {
  return `${currency.format(min * 0.05)}–${currency.format(max * 0.1)}`;
}

function ServiceIcon({ title }: { title: string }) {
  const props = { size: 27, weight: "thin" as const, "aria-hidden": true };
  if (title.includes("Agent")) return <Robot {...props} />;
  if (title.includes("Blueprint")) return <NotePencil {...props} />;
  if (title === "Arsenal") return <ShieldCheck {...props} />;
  if (title.includes("Business Spaces")) return <Buildings {...props} />;
  if (title.includes("Sovereign")) return <LockKeyOpen {...props} />;
  if (title.includes("Pioneer") || title.includes("Vanguard") || title.includes("Training")) return <GraduationCap {...props} />;
  if (title.includes("Managed")) return <GearSix {...props} />;
  if (title.includes("White-label")) return <Stack {...props} />;
  if (title.includes("Compute")) return <Lightning {...props} />;
  return <FlowArrow {...props} />;
}

export default function PartnerCommand() {
  const [contractValue, setContractValue] = useState(50000);
  const [rate, setRate] = useState(7.5);
  const [dealCount, setDealCount] = useState(3);
  const [serviceGroup, setServiceGroup] = useState<ServiceGroup>("BUILD");
  const commission = useMemo(() => Math.round(contractValue * (rate / 100)), [contractValue, rate]);
  const portfolioCommission = commission * dealCount;

  function loadDeal(value: number) {
    setContractValue(value);
    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="zen-partner-command">
    <main id="zen-main-content" tabIndex={-1} className="site-shell">
      <header className="topbar" id="top">
        <a className="brand" href="#top" aria-label="ZEN AI Co. Partner Command home">
          <Image src="/zen-mark.png" alt="" width={58} height={58} priority unoptimized />
          <span><strong>ZEN AI Co.</strong><small>Partner Command</small></span>
        </a>
        <nav aria-label="Partner dashboard sections">
          <a href="#opportunities">Offers</a>
          <a href="#ecosystem">Ecosystem</a>
          <a href="#rules">Rules</a>
        </nav>
        <div className="status-pill"><span /> Commission program · active</div>
      </header>

      <div className="hero-surface">
        <section className="hero-stage" aria-label="Partner reward overview">
          <div className="hero-copy">
            <p className="eyebrow">Commercial partner reward system</p>
            <h1>Help businesses grow.<br/><em>Earn through approved partnerships.</em></h1>
            <p className="hero-lede">
              Introduce the right business. Help define the opportunity. When ZEN AI Co.
              and the client both sign the commercial agreement, your approved commission
              is <strong>5–10%</strong> of the commissionable contract value.
            </p>
            <div className="signature-rule">
              <span className="rule-icon"><Check size={22} weight="bold" aria-hidden="true" /></span>
              <div><strong>Two signatures unlock eligibility</strong><small>ZEN AI Co. + client business</small></div>
            </div>
          </div>

          <div className="instrument-wrap">
            <div className="instrument-medallion" aria-hidden="true" />
            <div className="sovereign-crest" aria-hidden="true">
              <Image src="/partners/sovereign-crest.png" alt="" width={1672} height={941} priority />
              <span className="crest-core"><Image src="/zen-mark.png" alt="" width={112} height={112} priority unoptimized /></span>
            </div>
            <section className="calculator-card" id="calculator" aria-label="Partner commission calculator">
              <div className="card-kicker"><span>Live earnings estimator</span><b>01</b></div>
              <div className="value-row">
                <label htmlFor="contract-value">Commissionable contract value</label>
                <div className="money-input"><span>$</span><input id="contract-value" type="number" min="0" step="1000" value={contractValue} onChange={(event) => setContractValue(Math.max(0, Number(event.target.value)))} /></div>
              </div>
              <div className="rate-block">
                <div className="rate-label"><span>Approved commission rate</span><strong>{rate}%</strong></div>
                <input aria-label="Approved commission rate" className="rate-slider" type="range" min="5" max="10" step="0.5" value={rate} onInput={(event) => setRate(Number(event.currentTarget.value))} onChange={(event) => setRate(Number(event.target.value))} />
                <div className="rate-scale"><span>5%</span><span>7.5%</span><span>10%</span></div>
              </div>
              <div className="payout-panel" aria-live="polite">
                <span>Estimated commission</span>
                <strong>{currency.format(commission)}</strong>
                <small>Illustrative estimate · written partner terms control</small>
              </div>
              <div className="quick-values" aria-label="Example contract values">
                {[25000, 50000, 100000, 250000].map((value) => (
                  <button type="button" className={contractValue === value ? "active" : ""} key={value} onClick={() => setContractValue(value)}>{currency.format(value)}</button>
                ))}
              </div>
            </section>
          </div>

          <aside className="control-panel" aria-label="Eligibility and portfolio controls">
            <p className="control-title">Eligibility &amp; control</p>
            <div className="signature-control">
              <span className="mini-label">Signature required</span>
              <div className="party-row">
                <span className="party-icon"><Image src="/zen-mark.png" alt="" width={28} height={28} unoptimized /></span>
                <div><strong>ZEN AI Co.</strong><small>Signature</small></div>
                <b>REQ.</b>
              </div>
              <div className="control-plus">+</div>
              <div className="party-row">
                <span className="party-icon"><User size={29} weight="thin" aria-hidden="true" /></span>
                <div><strong>Client Business</strong><small>Signature</small></div>
                <b>REQ.</b>
              </div>
            </div>
            <div className="portfolio-control">
              <span className="mini-label">Projected portfolio control</span>
              <div className="portfolio-copy"><ShieldCheck size={25} weight="thin" aria-hidden="true" /><p><strong>Control: on approval</strong><small>You define the opportunity.<br/>We enable the execution.</small></p></div>
              <div className="deal-stepper">
                <button type="button" aria-label="Remove one deal" onClick={() => setDealCount(Math.max(1, dealCount - 1))}><Minus size={16} weight="bold" /></button>
                <span><b>{dealCount}</b><small>signed {dealCount === 1 ? "deal" : "deals"}</small></span>
                <button type="button" aria-label="Add one deal" onClick={() => setDealCount(Math.min(12, dealCount + 1))}><Plus size={16} weight="bold" /></button>
              </div>
              <div className="tracked-reward"><span>Trackable reward</span><strong>{currency.format(portfolioCommission)}</strong><small>Projected total at the selected rate</small></div>
            </div>
          </aside>
        </section>

        <section className="reward-path" aria-label="The path to reward">
          <div className="path-title"><span /> The path to reward <span /></div>
          <div className="path-grid">
            {REWARD_STEPS.map(({ number, title, text, icon: Icon }, index) => (
              <div className="path-step" key={number}>
                <div className="path-icon"><Icon size={31} weight="thin" aria-hidden="true" /><b>{number}</b></div>
                <div><strong>{title}</strong><small>{text}</small></div>
                {index < REWARD_STEPS.length - 1 && <ArrowUpRight className="path-arrow" size={18} weight="thin" aria-hidden="true" />}
              </div>
            ))}
          </div>
        </section>

        <nav className="capability-rail" aria-label="Commercial capability groups">
          <p>We deliver. You unlock value.</p>
          {[
            ["BUILD", "Agentic systems", FlowArrow],
            ["PLATFORM", "Secure & scalable", ShieldCheck],
            ["TRAIN", "AI & human teams", GraduationCap],
            ["OPERATE", "Production excellence", GearSix],
          ].map(([title, text, Icon]) => {
            const CapabilityIcon = Icon as typeof FlowArrow;
            return <a href="#ecosystem" key={title as string} onClick={() => setServiceGroup(title as ServiceGroup)}><CapabilityIcon size={28} weight="thin" aria-hidden="true" /><span><strong>{title as string}</strong><small>{text as string}</small></span></a>;
          })}
          <div className="rail-signoff"><Image src="/zen-mark.png" alt="" width={34} height={34} unoptimized /><span>Built for operators.<br/>Backed by Sovereign.</span></div>
        </nav>
      </div>

      <section className="section opportunity-section" id="opportunities">
        <div className="section-heading">
          <div><p className="eyebrow">Chargeable offer lanes</p><h2>Opportunity becomes <em>visible.</em></h2></div>
          <p>Use these existing internal planning anchors to understand deal scale—not as a public quote sheet. Select any lane to load its midpoint into the estimator.</p>
        </div>
        <div className="anchor-grid">
          {DEAL_ANCHORS.map((deal) => {
            const midpoint = Math.round((deal.min + deal.max) / 2);
            return (
              <button type="button" className="anchor-card" key={`${deal.tag}-${deal.name}-${deal.detail}`} onClick={() => loadDeal(midpoint)}>
                <div className="anchor-top"><span>{deal.tag}</span><ArrowUpRight size={19} weight="thin" aria-hidden="true" /></div>
                <h3>{deal.name}</h3><p>{deal.detail}</p>
                <div className="anchor-numbers"><span><small>Planning anchor</small><strong>{moneyRange(deal.min, deal.max)}{deal.cadence === "month" ? "/mo" : ""}</strong></span><span><small>5–10% reward</small><strong>{commissionRange(deal.min, deal.max)}{deal.cadence === "month" ? "/mo*" : ""}</strong></span></div>
              </button>
            );
          })}
        </div>
        <p className="anchor-note">*Recurring commissions apply only when the written partner agreement expressly includes the applicable recurring revenue and period. Anchors are based on the April 24, 2026 internal manual snapshot and require current ZEN approval before quoting.</p>
      </section>

      <section className="section ecosystem-section" id="ecosystem">
        <div className="section-heading compact">
          <div><p className="eyebrow">Services to scope with ZEN</p><h2>One partner surface.<br/><em>Every way we create value.</em></h2></div>
          <div className="service-tabs" role="tablist" aria-label="Commercial service categories">
            {(Object.keys(SERVICE_GROUPS) as ServiceGroup[]).map((group) => <button type="button" role="tab" aria-selected={serviceGroup === group} className={serviceGroup === group ? "active" : ""} key={group} onClick={() => setServiceGroup(group)}>{group}</button>)}
          </div>
        </div>
        <div className="services-layout">
          <div className="service-grid">
            {SERVICE_GROUPS[serviceGroup].map((service) => (
              <article className="service-card" key={service.title}>
                <div className="service-icon"><ServiceIcon title={service.title} /></div><div><h3><a href={serviceLinks[service.title]}>{service.title}</a></h3><p>{service.body}</p><small>{service.charge}</small></div>
              </article>
            ))}
          </div>
          <aside className="feature-stack">
            <p>Arsenal feature stack</p>
            <div className="feature-cloud">
              {["AI Agents", "Model Routing", "Files / Vault", "Tune", "Zen Mode", "Z-ENGINE", "Business Spaces", "Workflows", "Dashboards", "Execution Proof", "Integrations", "Sovereign"].map((feature, index) => <span className={index === 11 ? "featured" : ""} key={feature}>{feature}</span>)}
            </div>
            <small>Availability, integrations, deployment, and ongoing support are confirmed for each engagement. Discuss the required capabilities with ZEN before quoting or promising delivery.</small>
          </aside>
        </div>
      </section>

      <section className="sovereign-strip">
        <div className="sovereign-art" aria-hidden="true" />
        <div className="sovereign-copy">
          <p className="eyebrow">Sovereign • Arsenal Local Mode</p>
          <h2>Private execution.<br/><em>A differentiated doorway.</em></h2>
          <p>A browser-local execution lane inside Arsenal. Prepare a compatible selected model once, cache it locally, and use cloud-backed Mission Mode only when chosen.</p>
          <div className="metric-row"><span><b>0</b><small>provider calls<br/>in Local Mode</small></span><span><b>0</b><small>provider API<br/>keys required</small></span><span><b>0</b><small>ZEN credits<br/>in Local Mode</small></span><span><b><SealCheck size={35} weight="thin" aria-hidden="true" /></b><small>verifiable<br/>execution receipt</small></span></div>
          <p className="metric-note">Model payload size varies and is measured in hundreds of megabytes for the documented options—not 300 KB. Browser and device compatibility apply.</p>
        </div>
      </section>

      <section className="section rules-section" id="rules">
        <div className="section-heading">
          <div><p className="eyebrow">The rule that protects everyone</p><h2>No handshake math.<br/><em>Written terms win.</em></h2></div>
          <p>Partner participation is commission-based commercial revenue participation—not equity ownership or company-wide profit sharing.</p>
        </div>
        <div className="signature-board">
          <div className="signature-party"><span>01</span><p>ZEN AI Co.</p><strong>Signs</strong></div>
          <div className="signature-plus">+</div>
          <div className="signature-party"><span>02</span><p>Client business</p><strong>Signs</strong></div>
          <div className="signature-equals">=</div>
          <div className="signature-result"><span>Eligibility unlocked</span><strong>5–10%</strong><small>approved rate in writing</small></div>
        </div>
        <div className="rules-grid">
          <article><b>What counts</b><p>An accepted partner opportunity that results in a commercial agreement executed by ZEN AI Co. and the client.</p></article>
          <article><b>What controls</b><p>The written partner agreement or approved deal memo defines the rate, commissionable value, payout conditions, timing, exclusions, and recurring treatment.</p></article>
          <article><b>What does not count</b><p>Unregistered leads, casual mentions, unsigned proposals, verbal commitments, expired opportunities, or work excluded by written terms.</p></article>
        </div>
      </section>

      <section className="final-cta">
        <p className="eyebrow">Two public application paths</p>
        <h2>Choose your lane.<br/><em>Keep Arsenal protected.</em></h2>
        <p>Use the general affiliate form to apply for subscription referral rewards. Use the commercial partnership form for qualified business introductions and solution opportunities. Both continue in Arsenal and require sign-in to submit. Applications record interest for review; they do not confirm partner approval, commissions, or payout access. Agreement signing becomes available only after ZEN publishes approved terms.</p>
        <div className="cta-actions"><a className="primary-cta" href="https://arsenal.world/partners/enroll?program=commercial_partner">Commercial partnership application <ArrowUpRight size={18} weight="bold" /></a><a className="secondary-cta" href="https://arsenal.world/partners/enroll?program=affiliate_rewards">General affiliate application <ArrowUpRight size={18} weight="bold" /></a><Link href="/contact?topic=partners">Questions or trouble applying?</Link><a href="https://arsenal.world">Explore Arsenal</a><a href="/business-solutions">Business Solutions</a><Link href="/">Visit ZEN AI</Link></div>
      </section>

      <footer>
        <div className="brand"><Image src="/zen-mark.png" alt="" width={40} height={40} unoptimized /><span><strong>ZEN AI Co.</strong><small>Building intelligence · powering tomorrow</small></span></div>
        <p>Illustrative planning tool only. No commission is earned or payable unless the opportunity is accepted under written ZEN partner terms and the resulting commercial contract is executed by both ZEN AI Co. and the client. Approved documentation controls.</p>
        <span>© 2026 ZEN AI Co.</span>
      </footer>
    </main>
    </div>
  );
}
