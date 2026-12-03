import Link from "next/link";
import Image from "./site-image";
import styles from "./gateway-expansion.module.css";

const PUBLIC_RECORD = [
  {
    code: "A-01",
    title: "Accomplishments",
    copy: "A record built through practical learning, working systems, and repeated delivery.",
    facts: [
      ["Three annual program cycles", "AI Pioneer students ages 11–18 built and publicly deployed generative-AI applications during recorded instruction."],
      ["International replication", "The youth program was replicated in South Africa, with participants as young as 12."],
      ["2026 Presidential AI Challenge", "Founder Alex Leschik received a certificate recognizing his contribution to the Challenge."],
    ],
    href: "/work?category=accomplishments",
  },
  {
    code: "I-02",
    title: "Initiatives",
    copy: "Practical systems shaped around the work people and organizations need to do.",
    facts: [
      ["Organizational automation", "Recruiting and background-check workflows implemented with Microsoft 365, Power Automate, and SharePoint."],
      ["Forward Movers", "A moving-company quoting application built around room scanning and visual input."],
      ["Pop-Up Pastries & Treats", "Fundraiser links, Stripe checkout, and administrative dashboards built and test-validated."],
    ],
    href: "/work?category=initiatives",
  },
  {
    code: "P-03",
    title: "Clients & collaborators",
    copy: "Selected relationships spanning youth development, applied AI, and business operations.",
    facts: [
      ["Boys & Girls Clubs of Greater Washington", "Youth-development collaboration supporting practical AI literacy."],
      ["Thinkrr.ai", "Smart Business Solutions client."],
      ["Inspect Canada", "Smart Business Solutions client."],
    ],
    href: "/work?category=partners",
  },
  {
    code: "K-04",
    title: "Public knowledge",
    copy: "Evidence, editorial work, and principles that make the mission useful beyond a single project.",
    facts: [
      ["ZEN Legacy Dossier", "The 2023–2025 program record, supporting documents, and timestamped evidence."],
      ["ZEN Weekly", "Editorial coverage connecting AI and emerging technology to the decisions people make."],
      ["AI Literacy Constitution", "A public statement of the principles guiding ZEN’s literacy mission."],
    ],
    href: "/work?category=knowledge",
  },
] as const;

const TEAM_PRACTICE = [
  ["01", "Systems", "Turn intelligence into durable tools, platforms, and operating infrastructure."],
  ["02", "Learning", "Make AI understandable through guided practice and real creation."],
  ["03", "Programs", "Design pathways that connect participation, work, evidence, and advancement."],
  ["04", "Partnerships", "Build alongside schools, communities, businesses, and institutions."],
] as const;

export default function GatewayExpansion() {
  return <div className={styles.expansion}>
    <section id="company" className={styles.company} data-motion-scope>
      <div className={styles.companyCopy}>
        <span className={styles.eyebrow}>The company behind the work</span>
        <h2>Human agency. Applied intelligence.</h2>
        <p>ZEN AI Co. builds intelligent systems for organizations and practical literacy programs for people. The same principle connects both: people should understand, direct, and benefit from the systems they use.</p>
        <div className={styles.companyActions}><Link prefetch={false} href="/about-zen">The company & selected delivery <span aria-hidden="true">→</span></Link><Link prefetch={false} href="/ai-literacy-constitution">Read the AI Literacy Constitution <span aria-hidden="true">→</span></Link></div>
      </div>
      <div className={styles.civicSeal} aria-hidden="true">
        <div className={styles.civicSealRays} /><div className={styles.civicSealOrbit} />
        <div className={styles.civicSealCore}><Image src="/zen-brand-logo-white.png" alt="" width={128} height={128} sizes="96px" /><span>Human agency</span></div>
        <small>LEARN · BUILD · DEPLOY · PROVE</small>
      </div>
    </section>
    <section id="impact" className={styles.impact}>
      <header className={styles.impactHeader}>
        <div><span className={styles.eyebrow}>Public work / Explore the evidence</span><h2>A record of practical delivery.</h2></div>
        <Link prefetch={false} href="/work">Explore all public work <span aria-hidden="true">↗</span></Link>
      </header>
      <div className={styles.recordGrid}>
        {PUBLIC_RECORD.map(item => <article key={item.code}>
          <span className={styles.recordCode}>{item.code}</span>
          <h3><Link prefetch={false} href={item.href}>{item.title} <span aria-hidden="true">↗</span></Link></h3><p>{item.copy}</p>
          <details><summary>Inside the record <span aria-hidden="true">+</span></summary>
            <dl className={styles.recordFacts}>{item.facts.map(([title,detail])=><div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
            <Link prefetch={false} className={styles.recordAction} href={item.href}>Open the complete record →</Link>
          </details>
        </article>)}
      </div>
    </section>
    <section id="team" className={styles.team}>
      <div className={styles.teamIntro}><span className={styles.eyebrow}>The people behind the system</span><h2>Human-led by design.</h2>
        <p>Operators, educators, builders, and community partners working across systems and learning.</p>
        <div className={styles.teamLinks}><a href="https://www.linkedin.com/company/z3nai/" target="_blank" rel="noopener noreferrer">Meet ZEN on LinkedIn ↗</a><Link prefetch={false} href="/contact">Contact the team →</Link></div>
      </div>
      <div className={styles.teamLedger}>{TEAM_PRACTICE.map(([number,title,copy])=><article key={number}><span>{number}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div>
    </section>
  </div>;
}
