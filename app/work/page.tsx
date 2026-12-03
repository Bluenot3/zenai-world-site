import ExploreZEN from "../components/zen/ExploreZEN";
import CompanyRecord from "../components/zen/CompanyRecord";
import BrandMark from "../components/zen/BrandMark";
import EcosystemContext from "../components/zen/EcosystemContext";
import type { Metadata } from "next";
import Image from "../site-image";
import Link from "next/link";

import { TreasuryBackdrop, TreasuryPageFrame } from "../treasury-chrome";
import { ZEN_CANONICAL_ORIGIN, ZEN_ORGANIZATION_ID } from "../seo-data";
import { StructuredData } from "../structured-data";
import { listPublications } from "./content.server";
import styles from "./work.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Public Work",
  description:
    "Published accomplishments, partnerships, initiatives, and public knowledge from ZEN AI Co.",
  alternates: { canonical: "/work" },
  openGraph: {
    type: "website",
    url: `${ZEN_CANONICAL_ORIGIN}/work`,
    title: "Public Work | ZEN AI Co.",
    description:
      "Published accomplishments, partnerships, initiatives, and public knowledge from ZEN AI Co.",
  },
};

const labels = {
  accomplishments: "Accomplishments",
  partners: "Partners",
  initiatives: "Initiatives",
  knowledge: "Public knowledge",
} as const;

export default async function WorkIndex({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const requestedCategory = (await searchParams).category;
  const publications = await listPublications();
  const category =
    requestedCategory && requestedCategory in labels
      ? (requestedCategory as keyof typeof labels)
      : null;
  const visible = category
    ? publications.filter(
        (publication) => publication.document.listing.category === category,
      )
    : publications;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${ZEN_CANONICAL_ORIGIN}/work#webpage`,
    url: `${ZEN_CANONICAL_ORIGIN}/work`,
    name: "ZEN AI Co. Public Work",
    description:
      "Published accomplishments, partnerships, initiatives, and public knowledge from ZEN AI Co.",
    about: { "@id": ZEN_ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: publications.length,
      itemListElement: publications.map((publication, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${ZEN_CANONICAL_ORIGIN}/work/${publication.slug}`,
        name: publication.document.title,
        description: publication.document.summary,
      })),
    },
  };

  return (
    <main id="zen-main-content" tabIndex={-1} className={styles.shell}>
      <StructuredData id="zen-public-work-data" data={structuredData} />
      <TreasuryBackdrop variant="archive" />
      <TreasuryPageFrame chapter="PUBLIC RECORD / 01" serial="ZEN-WORK-MMXXVI" />
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand} aria-label="ZEN AI World home">
          <BrandMark size={34} tone="ink"/>
          <strong>ZEN AI Co.</strong>
        </Link>
        <nav aria-label="Page navigation">
          <Link href="/">Home</Link>
          <a href="https://arsenal.world">Enter Arsenal ↗</a>
        </nav>
      </header>

      <section className={styles.page}>
        <header className={styles.hero}>
          <p>Public record</p>
          <h1>{category ? labels[category] : "Work made visible."}</h1>
          <div>
            Explore the accomplishments, collaborations, initiatives, and
            ideas shaping ZEN AI Co.—with the context behind each one.
          </div>
        </header>

        <nav className="work-filter" aria-label="Filter public work">
          <Link data-active={!category} href="/work">
            All
          </Link>
          {Object.entries(labels).map(([key, label]) => (
            <Link
              data-active={category === key}
              href={`/work?category=${key}`}
              key={key}
            >
              {label}
            </Link>
          ))}
        </nav>

        {visible.length ? (
          <div className="work-list">
            {visible.map((publication) => (
              <Link href={`/work/${publication.slug}`} key={publication.pageId}>
                <span>
                  {labels[publication.document.listing.category]}
                </span>
                <h2>{publication.document.title}</h2>
                <p>{publication.document.summary}</p>
                <strong>Read page →</strong>
              </Link>
            ))}
          </div>
        ) : (
          <section aria-label="Published ZEN records">
            <div className={styles.empty}>
              <h2>{category ? "No published entries in this category." : "Explore the published ZEN record."}</h2>
              <p>The founding dossier, field archive, and ZEN Weekly are available below.</p>
              {category && publications.length > 0 ? <Link href="/work">Browse all public work →</Link> : null}
            </div>
            <div className="work-list">
              <Link href="/legacy-dossier"><span>Founding evidence</span><h2>Legacy dossier</h2><p>Read the founding record and inspect the downloadable source documents.</p><strong>Open the dossier →</strong></Link>
              <Link href="/gallery"><span>Field archive</span><h2>The work in pictures</h2><p>Explore photographs and context from ZEN’s educational work.</p><strong>Explore the gallery →</strong></Link>
              <Link href="/zen-weekly"><span>Public knowledge</span><h2>ZEN Weekly</h2><p>Read published editions and explore the visual archive.</p><strong>Read ZEN Weekly →</strong></Link>
            </div>
          </section>
        )}
      </section>
      <CompanyRecord/>
      <EcosystemContext chapter="work"/>
    <ExploreZEN/>
    </main>
  );
}
