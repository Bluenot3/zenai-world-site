import Link from "next/link";
import { ARSENAL_GATEWAY_LINKS } from "../lib/program-access-links";
import styles from "./company-portfolio.module.css";
import CapabilityArt, { ZenMark } from "./capability-art";

const LINKS = {
  arsenal: "https://arsenal.world",
  business: ARSENAL_GATEWAY_LINKS.business,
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
    status: "Ages 11–18",
    action: "Open AI Pioneer",
    art: "pioneer",
    title: "AI Pioneer Program",
    category: "Youth AI literacy",
    copy: "Build an AI app, test it with other students and show how it works.",
    href: LINKS.pioneer,
    tone: "historic",
  },
  {
    code: "02 / CAREERS",
    status: "Adults",
    action: "Open Vanguard",
    art: "vanguard",
    title: "Vanguard Program",
    category: "Adult AI literacy",
    copy: "Practical AI skills for adults, founders, and career changers who want to use the tools in their own work.",
    href: LINKS.vanguard,
    tone: "vanguard",
  },
  {
    code: "03 / FAMILIES",
    status: "In development",
    action: "Explore the homeschool kit",
    art: "home",
    title: "ZEN Homeschool Kit",
    category: "Learning at home",
    copy: "A future learning pathway for homeschool families and learning communities.",
    href: LINKS.homeschool,
    tone: "home",
  },
  {
    code: "04 / EDUCATORS",
    status: "In development",
    action: "Explore educator training",
    art: "trainer",
    title: "Train-the-Trainer",
    category: "Facilitator training",
    copy: "A future facilitator pathway for educators and community leaders.",
    href: LINKS.trainer,
    tone: "trainer",
  },
  {
    code: "05 / GROUPS",
    status: "By arrangement",
    action: "Plan a group program",
    art: "institution",
    title: "Institutional Programs",
    category: "Schools and organizations",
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
          <span className={styles.darkEyebrow}>01 / Organizational capability</span><h3><a href={LINKS.business}>Smart Business Solutions</a></h3>
          <p>Bring us a workflow that takes too many handoffs, a tool your team needs, or a process ready for a better approach. We help define and build the system around it.</p>
          <div className={styles.capabilityList}>{BUSINESS_CAPABILITIES.map(capability=><div key={capability.code}><span>{capability.code}</span><div><h4><a href={LINKS.business}>{capability.title}</a></h4><p>{capability.copy}</p></div></div>)}</div>
          <a className={styles.businessCta} href={LINKS.business}>Explore business solutions</a>
        </div>
        <aside className={styles.arsenalInstrument}>
          <div className={styles.arsenalSerial}><span>THE OPERATING FOUNDATION</span><span>A / 01</span></div>
          <CapabilityArt kind="operations" id="business-architecture" />
          <div className={styles.platformBrand}><ZenMark id="arsenal-platform-mark" className={styles.platformMark} /><div><span>ZEN AI CO. PRESENTS</span><h4>Arsenal</h4></div></div>
          <p>Agents, workflows, knowledge, and Business Spaces in one operating environment.</p>
          <div className={styles.arsenalCapabilities}><span>Knowledge</span><span>Agents</span><span>Workflows</span><span>Business Spaces</span></div>
          <a href={LINKS.arsenal} {...externalLinkProps(LINKS.arsenal)}>Enter Arsenal <span aria-hidden="true">↗</span></a>
          <Link prefetch={false} className={styles.spaceLink} href="/business-solutions#business-spaces">Explore Business Spaces</Link>
        </aside>
      </article>
      <Link prefetch={false} className={styles.constitutionBand} href="/compute-intelligence"><span>Infrastructure advisory</span><strong>Compute Intelligence</strong><span>Explore the program <i aria-hidden="true">↗</i></span></Link>
      <div id="programs" className={styles.programRegistry}>
        <header className={styles.programHeader}><div><span className={styles.eyebrow}>02 / Human capability</span><h3>Literacy &amp; Advancement Programs</h3></div><Link prefetch={false} href="/programs">Compare all programs ↗</Link></header>
        <div className={styles.programGrid}>{PROGRAMS.map((program,index)=><a className={styles.programCard} data-tone={program.tone} href={program.href} key={program.code} {...externalLinkProps(program.href)} data-motion-scope>
          <div className={styles.programVisual}><CapabilityArt kind={program.art} id={`program-${index}`} fill /></div>
          <div className={styles.programCopy}>
            <div className={styles.programCardHead}><span>{program.code}</span><small>{program.status}</small></div>
            <span className={styles.programCategory}>{program.category}</span>
            <h4>{program.title}</h4>
            <p>{program.copy}</p>
            <strong className={styles.programAction}>{program.action} <span aria-hidden="true">{program.href.startsWith("https:") ? "↗" : "→"}</span></strong>
          </div>
        </a>)}</div>
      </div>
      <a className={styles.constitutionBand} href={LINKS.constitution}><span>THE PUBLIC FOUNDATION</span><strong>AI Literacy Constitution</strong><span>Read the principles <i aria-hidden="true">↗</i></span></a>
    </div>
  </section>;
}
