import ExploreZEN from "../components/zen/ExploreZEN";
import BrandMark from "../components/zen/BrandMark";
import EcosystemContext from "../components/zen/EcosystemContext";
import type { Metadata } from "next";
import Image from "../site-image";
import Link from "next/link";

import { PROGRAM_LOGIN_LINKS } from "../../lib/program-access-links";
import {
  ZEN_CANONICAL_ORIGIN,
  ZEN_ORGANIZATION_ID,
  breadcrumbStructuredData,
} from "../seo-data";
import { StructuredData } from "../structured-data";
import { TreasuryBackdrop, TreasuryPageFrame } from "../treasury-chrome";
import styles from "./programs.module.css";

export const metadata: Metadata = {
  title: "AI Literacy Programs for Youth, Educators & Organizations",
  description:
    "Explore project-based AI literacy programs from ZEN AI Co. for youth ages 11–18, families, educators, trainers, and institutions.",
  alternates: { canonical: "/programs" },
  openGraph: {
    type: "website",
    url: `${ZEN_CANONICAL_ORIGIN}/programs`,
    title: "AI Literacy Programs | ZEN AI Co.",
    description:
      "Project-based AI literacy pathways for youth, families, educators, trainers, and institutions.",
  },
};

const PROGRAMS = [
  {
    id: "pioneer",
    code: "ZEN-P-01",
    title: "AI Pioneer Program",
    audience: "Youth, families, educators, and community learning partners",
    overview:
      "ZEN's landmark youth AI literacy pathway moves from responsible foundations into practical building, project evidence, and public capability.",
    outcomes: [
      "Understand foundational AI concepts and responsible use",
      "Build practical projects with age-appropriate AI tools",
      "Create evidence that can support progress and completion",
    ],
    protectedHref: PROGRAM_LOGIN_LINKS.pioneer,
    action: "View access in Arsenal",
    availability: "Program details in Arsenal",
  },
  {
    id: "vanguard",
    code: "ZEN-V-02",
    title: "ZEN Vanguard",
    audience: "Adults, operators, founders, technical builders, and career changers",
    overview:
      "An adult AI literacy pathway connecting responsible practice, agent building, and operational skills for professional work.",
    outcomes: [
      "Build a grounded understanding of AI systems and their limits",
      "Evaluate practical uses, tradeoffs, and safety considerations",
      "Produce project evidence inside the protected Program workspace",
    ],
    protectedHref: PROGRAM_LOGIN_LINKS.vanguard,
    action: "View access in Arsenal",
    availability: "Program details in Arsenal",
  },
  {
    id: "homeschool",
    code: "ZEN-H-03",
    title: "Homeschool AI Kit",
    audience: "Homeschool families, learning pods, and parent-led communities",
    overview:
      "A flexible AI literacy pathway designed to help families introduce useful concepts, guided practice, and project-based learning with human oversight.",
    outcomes: [
      "Choose a learning path suited to the learner and household",
      "Use practical activities to connect concepts with real work",
      "Prepare the right delivery and support format with ZEN",
    ],
    protectedHref: "/contact?topic=homeschool-ai-kit",
    action: "Ask about availability",
    availability: "In development · inquiries only",
  },
  {
    id: "train-the-trainer",
    code: "ZEN-T-04",
    title: "Train-the-Trainer",
    audience: "Educators, facilitators, organizational leaders, and program operators",
    overview:
      "A multiplier pathway for people preparing to facilitate AI literacy responsibly within schools, organizations, and communities.",
    outcomes: [
      "Translate AI literacy into an audience-appropriate delivery plan",
      "Practice facilitation, review, and evidence standards",
      "Prepare a scoped institutional or community rollout",
    ],
    protectedHref: "/contact?topic=train-the-trainer",
    action: "Ask about availability",
    availability: "In development · inquiries only",
  },
  {
    id: "institutional",
    code: "ZEN-I-05",
    title: "Institutional Programs",
    audience: "Schools, nonprofits, workforce initiatives, and public-interest partners",
    overview:
      "Cohort and institution-level pathways shaped around audience, outcomes, delivery context, safeguarding, and verifiable evidence.",
    outcomes: [
      "Define the cohort, delivery constraints, and success criteria",
      "Select an existing ZEN pathway or a scoped institutional format",
      "Connect public discovery to protected delivery and progress in Arsenal",
    ],
    protectedHref: "/contact?topic=institutional",
    action: "Plan an institutional program",
    availability: "By arrangement · scope with ZEN",
  },
] as const;

const FAQS = [
  {
    question: "Can I review Program information without an account?",
    answer:
      "Yes. This page is public. An Arsenal account is required only when you enter protected enrollment, curriculum, progress, artifacts, or credential workflows.",
  },
  {
    question: "Are all program formats open for enrollment?",
    answer:
      "AI Pioneer and Vanguard provide current access details in Arsenal. The Homeschool AI Kit and Train-the-Trainer are in development. Institutional delivery is scoped with ZEN; an inquiry does not reserve a place or confirm a delivery date.",
  },
  {
    question: "Do public Program pages grant enrollment or credentials?",
    answer:
      "No. Public information explains the pathway. Enrollment, completion, and account-specific credentials remain protected Arsenal operations.",
  },
] as const;

export default function ProgramsPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${ZEN_CANONICAL_ORIGIN}/programs#webpage`,
        url: `${ZEN_CANONICAL_ORIGIN}/programs`,
        name: "ZEN AI Co. AI Literacy Programs",
        description: metadata.description,
        about: { "@id": ZEN_ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: PROGRAMS.length,
          itemListElement: PROGRAMS.map((program, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${ZEN_CANONICAL_ORIGIN}/programs#${program.id}`,
            name: program.title,
            description: program.overview,
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${ZEN_CANONICAL_ORIGIN}/programs#faq`,
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
  const breadcrumbs = breadcrumbStructuredData([
    { name: "ZEN AI Co.", url: `${ZEN_CANONICAL_ORIGIN}/` },
    { name: "Programs", url: `${ZEN_CANONICAL_ORIGIN}/programs` },
  ]);

  return (
    <main id="zen-main-content" tabIndex={-1} className={styles.shell}>
      <StructuredData id="zen-programs-data" data={structuredData} />
      <StructuredData id="zen-programs-breadcrumbs" data={breadcrumbs} />
      <TreasuryBackdrop variant="charter" />
      <TreasuryPageFrame chapter="PROGRAMS / PUBLIC DISCOVERY" serial="ZEN-PROGRAMS-2026" />

      <header className={styles.topbar}>
        <Link href="/" className={styles.brand} aria-label="ZEN AI Co. home">
          <BrandMark size={38} tone="ink"/>
          <strong>ZEN AI Co.</strong>
        </Link>
        <nav aria-label="Program navigation">
          <Link href="/work">Public work</Link>
          <Link href="/start">Start with ZEN</Link>
        </nav>
      </header>

      <section className={styles.hero} aria-labelledby="programs-title">
        <p>PUBLIC PROGRAM REGISTER / LEARN BEFORE YOU ENTER</p>
        <h1 id="programs-title">Programs that turn knowledge into agency.</h1>
        <div>
          <p>
            Explore the audience, purpose, and intended outcomes of each ZEN
            pathway without signing in. AI Pioneer and Vanguard continue in Arsenal
            for current access details. Other formats require an availability
            inquiry or a scoped conversation with ZEN.
          </p>
          <span>PUBLIC DISCOVERY → PROTECTED EXECUTION</span>
        </div>
      </section>

      <EcosystemContext chapter="programs"/>
      <section className={styles.grid} aria-label="ZEN Programs">
        {PROGRAMS.map((program, index) => (
          <article className={styles.card} id={program.id} key={program.id}>
            <header>
              <span>{program.code}</span>
              <i>{String(index + 1).padStart(2, "0")}</i>
            </header>
            <p className={styles.audience}>{program.audience}</p>
            <h2>{program.title}</h2>
            <p>{program.overview}</p>
            <p className={styles.availability}>{program.availability}</p>
            <h3>Intended outcomes</h3>
            <ul>
              {program.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
            <a href={program.protectedHref}>
              {program.action} <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </section>

      <section className={styles.boundary} aria-labelledby="program-boundary-title">
        <div>
          <p>THE ACCESS BOUNDARY</p>
          <h2 id="program-boundary-title">Public understanding. Protected delivery.</h2>
        </div>
        <dl>
          <div>
            <dt>Public on ZEN</dt>
            <dd>Program purpose, audience, intended outcomes, public proof, and eligibility context.</dd>
          </div>
          <div>
            <dt>Protected in Arsenal</dt>
            <dd>Enrollment, purchased curriculum, progress, private artifacts, completion state, and credentials.</dd>
          </div>
        </dl>
      </section>

      <section className={styles.selection} aria-labelledby="program-selection-title"><p className={styles.selectionEyebrow}>CHOOSING A PATHWAY</p><h2 id="program-selection-title">Begin with the learner.<br/>Then choose the format.</h2><p>The most useful starting point is the audience, delivery context, and kind of work participants want to create. Current availability is listed explicitly for each pathway.</p><div className={styles.comparisonWrap} tabIndex={0} role="region" aria-label="Compare ZEN learning pathways"><table className={styles.comparison}><thead><tr><th scope="col">Pathway</th><th scope="col">Context</th><th scope="col">The first conversation</th></tr></thead><tbody><tr><th scope="row">AI Pioneer</th><td>Youth AI literacy, ages 11–18; guided project creation.</td><td>Review current access details in Arsenal and confirm the appropriate learner context.</td></tr><tr><th scope="row">Vanguard</th><td>Adult and professional AI literacy; practical operating questions.</td><td>Connect the learning objective with a useful project or professional task.</td></tr><tr><th scope="row">Homeschool AI Kit</th><td>Family and parent-led learning; in development.</td><td>Share learner needs and supervision context in an availability inquiry.</td></tr><tr><th scope="row">Train-the-Trainer</th><td>Facilitators and educators; in development.</td><td>Describe your audience, delivery role, and facilitation needs.</td></tr><tr><th scope="row">Institutional</th><td>Schools, nonprofits, workforce initiatives; by arrangement.</td><td>Define the cohort, setting, practical artifacts, safeguarding, and success criteria.</td></tr></tbody></table></div><div className={styles.artifactNote}><strong>What counts as useful evidence?</strong><p>A working application, an explainable demonstration, a project artifact, or a documented process can make learning inspectable. The appropriate evidence and completion requirements are determined by the specific Program; public examples do not grant a credential.</p></div></section>

      <section className={styles.faq} aria-labelledby="program-faq-title">
        <p>PROGRAM FAQ</p>
        <h2 id="program-faq-title">Know the boundary before continuing.</h2>
        {FAQS.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
    <ExploreZEN/>
    </main>
  );
}
