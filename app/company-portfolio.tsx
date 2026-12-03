import Image from "./site-image";
import { ARSENAL_GATEWAY_LINKS } from "../lib/program-access-links";
import styles from "./company-portfolio.module.css";
import CapabilityArt from "./capability-art";

const LINKS = {
  arsenal: "https://arsenal.world",
  businessSpace: ARSENAL_GATEWAY_LINKS.business,
  pioneer: "https://arsenal.world/programs/pioneer",
  vanguard: "https://arsenal.world/programs/vanguard",
  homeschool: "/programs#homeschool",
  trainer: "/programs#train-the-trainer",
  institutional: "/programs#institutional",
  constitution: "/ai-literacy-constitution",
} as const;

const BUSINESS_CAPABILITIES = [
  {
    code: "SBS-01",
    title: "Custom AI Applications & Agents",
    copy: "Quoting tools, knowledge assistants, and purpose-built applications designed around a specific business process.",
  },
  {
    code: "SBS-02",
    title: "Workflow Automation",
    copy: "Connect intake, approvals, follow-up, and shared records so your team spends less effort moving information by hand.",
  },
  {
    code: "SBS-03",
    title: "AI Planning & Systems Integration",
    copy: "Identify a useful starting point, connect the tools you rely on, and keep people in control of important decisions.",
  },
] as const;
const PROGRAMS = [
  {
    code: "01 / YOUTH",
    title: "AI Pioneer Program",
    category: "Youth AI literacy",
    copy: "For ages 11–18: understand AI, build working applications, and carry the proof forward.",
    href: LINKS.pioneer,
    tone: "historic",
  },
  {
    code: "02 / EMERGING SYSTEMS",
    title: "Vanguard Program",
    category: "Adult AI literacy",
    copy: "Practical AI skills for adults, founders, and career changers who want to use the tools in their own work.",
    href: LINKS.vanguard,
    tone: "vanguard",
  },
  {
    code: "03 / HOME LEARNING",
    title: "ZEN Homeschool Kit",
    category: "Family capability",
    copy: "A future learning pathway for homeschool families and learning communities.",
    href: LINKS.homeschool,
    tone: "home",
  },
  {
    code: "04 / MULTIPLIER PATH",
    title: "Train-the-Trainer",
    category: "Educator advancement",
    copy: "A future facilitator pathway for educators and community leaders.",
    href: LINKS.trainer,
    tone: "trainer",
  },
  {
    code: "05 / INSTITUTIONAL",
    title: "Institutional Programs",
    category: "Cohort capability",
    copy: "Shape a cohort program around your audience, objectives, and delivery needs.",
    href: LINKS.institutional,
    tone: "historic",
  },
] as const;

function externalLinkProps(href: string) {
  return href.startsWith("https://")
    ? ({ target: "_blank", rel: "noopener noreferrer" } as const)
    : {};
}

export default function CompanyPortfolio() {
  return <section id="solutions" className={styles.portfolio} aria-labelledby="company-portfolio-title">
    <div className={styles.shell}>
      <header className={styles.introduction}>
        <div><span className={styles.eyebrow}>ZEN AI Co. / Business systems & practical learning</span><h2 id="company-portfolio-title">Build better systems.<span>Develop stronger people.</span></h2></div>
        <p>Custom systems help organizations put AI to work. Practical programs help people understand it, build with it, and apply it with confidence.</p>
      </header>
      <article className={styles.businessInstrument} data-motion-scope>
        <div className={styles.businessCopy}>
          <span className={styles.darkEyebrow}>01 / Organizational capability</span><h3>Smart Business Solutions</h3>
          <p>Bring us a workflow that takes too many handoffs, a tool your team needs, or a process ready for a better approach. We help define and build the system around it.</p>
          <div className={styles.capabilityList}>{BUSINESS_CAPABILITIES.map(capability=><div key={capability.code}><span>{capability.code}</span><div><h4>{capability.title}</h4><p>{capability.copy}</p></div></div>)}</div>
          <a className={styles.businessCta} href="/contact?topic=business">Talk through a business project <span aria-hidden="true">↗</span></a>
        </div>
        <aside className={styles.arsenalInstrument}>
          <div className={styles.arsenalSerial}><span>THE OPERATING FOUNDATION</span><span>A / 01</span></div>
          <CapabilityArt kind="transform" id="business-architecture" />
          <div className={styles.platformBrand}><Image src="/zen-brand-logo-white.png" alt="" width={48} height={48} sizes="48px" /><div><span>ZEN AI CO. PRESENTS</span><h4>Arsenal</h4></div></div>
          <p>Agents, workflows, knowledge, and Business Spaces in one operating environment.</p>
          <div className={styles.arsenalCapabilities}><span>Knowledge</span><span>Agents</span><span>Workflows</span><span>Business Spaces</span></div>
          <a href={LINKS.arsenal} {...externalLinkProps(LINKS.arsenal)}>Enter Arsenal <span aria-hidden="true">↗</span></a>
          <a className={styles.spaceLink} href={LINKS.businessSpace} {...externalLinkProps(LINKS.businessSpace)}>Create a Business Space →</a>
        </aside>
      </article>
      <a className={styles.constitutionBand} href="/compute-intelligence"><span>Smart Business Solutions</span><strong>Compute Intelligence</strong><span>Explore the program <i aria-hidden="true">↗</i></span></a>
      <div id="programs" className={styles.programRegistry}>
        <header className={styles.programHeader}><div><span className={styles.eyebrow}>02 / Human capability</span><h3>Literacy &amp; Advancement Programs</h3></div><a href="/programs">Compare all programs ↗</a></header>
        <div className={styles.programGrid}>{PROGRAMS.map((program,index)=><a className={styles.programCard} data-tone={program.tone} href={program.href} key={program.code} {...externalLinkProps(program.href)} data-motion-scope>
          <div className={styles.programVisual}><CapabilityArt kind={index===0?"learn":index===1?"build":index===2?"learn":index===3?"partner":"transform"} id={`program-${index}`} /></div>
          <div className={styles.programCopy}><div className={styles.programCardHead}><span>{program.code}</span><small>{index===2||index===3?"In development":index===4?"By arrangement":"Explore program"}</small></div><span className={styles.programCategory}>{program.category}</span><h4>{program.title}</h4><p>{program.copy}</p><strong className={styles.programAction}>{index===2||index===3?"Ask about the pathway":"Explore the pathway"} <span aria-hidden="true">→</span></strong></div>
        </a>)}</div>
      </div>
      <a className={styles.constitutionBand} href={LINKS.constitution}><span>THE PUBLIC FOUNDATION</span><strong>AI Literacy Constitution</strong><span>Read the principles <i aria-hidden="true">↗</i></span></a>
    </div>
  </section>;
}
