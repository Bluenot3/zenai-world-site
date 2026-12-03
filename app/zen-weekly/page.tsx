import ExploreZEN from "../components/zen/ExploreZEN";
import {ArchiveDisplay} from "./archive-display";
import {IssueCover} from "./issue-cover";
import {publicationOutline} from "./editorial";
import BrandMark from "../components/zen/BrandMark";
import type { Metadata } from "next";
import Link from "next/link";

import { getZenWeeklyHome } from "./publication.server";
import {
  formatPublicationDate,
  issueNumberLabel,
  publicationDisplayTitle,
  PublicationUnavailable,
  safePublicationImage,
  ZenWeeklyMasthead,
} from "./publication-renderer";
import { extractZenPublicationVisuals, publicationReadingMinutes } from "./publication";
import { ImageLightbox } from "./image-lightbox";
import type { ZenWeeklyHomeData } from "./publication.server";
import styles from "./zen-weekly.module.css";
import { ZenWeeklyVisualArchive } from "./visual-archive";

export const dynamic = "force-dynamic";

const canonicalUrl = "https://www.zenai.world/zen-weekly";
const description =
  "ZEN Weekly is ZEN AI Co.’s public record of long-form intelligence on technology, society, and the systems shaping what comes next.";

export const metadata: Metadata = {
  title: "ZEN Weekly",
  description,
  alternates: {
    canonical: canonicalUrl,
    types: { "application/rss+xml": `${canonicalUrl}/feed.xml` },
  },
  openGraph: {
    type: "website",
    title: "ZEN Weekly | ZEN AI Co.",
    description,
    url: canonicalUrl,
    images: [{ url: "/og.png", alt: "ZEN AI Co." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZEN Weekly | ZEN AI Co.",
    description,
    images: ["/og.png"],
  },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const searchValue = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function ZenWeeklyHomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const data = await getZenWeeklyHome({
    archivePage: Number(searchValue(params.page)),
    visualPage: Number(searchValue(params.visualPage)),
    query: searchValue(params.q),
    year: searchValue(params.year),
    visualFilter: searchValue(params.visual),
  });
  return <ZenWeeklyEdition data={data} />;
}

export function ZenWeeklyEdition({ data }: { data: ZenWeeklyHomeData }) {
  if (!data.available) return <PublicationUnavailable />;

  const latest = data.latestArticle;
  const latestCover = safePublicationImage(latest?.coverUrl);
  const recent = data.recentIssues.slice(0, 3);
  const archivePreview = data.recentIssues.slice(0, 3);
  const dispatchVisuals = latest ? extractZenPublicationVisuals(latest, latest.sections).filter(visual => visual.role !== "cover").slice(0, 3) : [];
  const latestChapters=latest?publicationOutline(latest.sections).slice(0,3):[];
  const readingMinutes = latest ? publicationReadingMinutes(latest.sections) : null;
  const archiveByYear = Array.from(
    data.archive.issues.reduce((years, issue) => {
      const year = /^\d{4}/.exec(issue.issueDate)?.[0] ?? "Archive";
      const issues = years.get(year) ?? [];
      issues.push(issue);
      years.set(year, issues);
      return years;
    }, new Map<string, typeof data.archive.issues>()),
  );

  const archivePageCount = Math.max(1, Math.ceil(data.archive.total / data.archive.pageSize));
  const archiveHref = (page: number) => {
    const query = new URLSearchParams();
    if (data.archive.query) query.set("q", data.archive.query);
    if (data.archive.year) query.set("year", data.archive.year);
    if (page > 1) query.set("page", String(page));
    if (data.visuals.page > 1) query.set("visualPage", String(data.visuals.page));
    if (data.visuals.filter !== "all") query.set("visual", data.visuals.filter);
    const serialized = query.toString();
    return `/zen-weekly${serialized ? `?${serialized}` : ""}#archive`;
  };


  return (
    <main id="zen-main-content" tabIndex={-1} className={styles.publicationPage}>
      <ZenWeeklyMasthead issue={latest} />
      <div className={styles.publicationInner}>
        <nav className={styles.editionIndex} aria-label="Explore ZEN Weekly"><Link href="#latest-issue-heading"><span>01</span> The current edition</Link><Link href="#visual-archive"><span>02</span> Visual intelligence</Link><Link href="#archive"><span>03</span> Every edition</Link><a href="/zen-weekly/feed.xml"><span>↗</span> Follow by RSS</a></nav>
        <div className={styles.frontPageFolio}>
          <span>Latest public edition</span>
          <span aria-hidden="true">ZEN · WEEKLY · RECORD</span>
          <Link href="#archive">Browse the complete archive ↓</Link>
        </div>
        {latest ? (
          <section className={styles.latestGrid} aria-labelledby="latest-issue-heading">
            <article className={styles.latestStory}>
              <div className={styles.latestCopy}>
                <p className={styles.latestLabel}>Latest</p>
                <h1 className={styles.latestHeadline} data-long={publicationDisplayTitle(latest.title).length>75} id="latest-issue-heading">{publicationDisplayTitle(latest.title)}</h1>
                {latest.summary ? <p className={styles.latestSummary}>{latest.summary}</p> : null}
                <div className={styles.editionMeta}>
                  <time dateTime={latest.issueDate}>{formatPublicationDate(latest.issueDate)}</time>
                  {issueNumberLabel(latest) ? <span>{issueNumberLabel(latest)}</span> : null}
                  {latest.byline ? <span>By {latest.byline}</span> : null}
                  {readingMinutes ? <span>{readingMinutes} min read</span> : null}
                </div>
                <Link className={styles.readLink} href={latest.canonicalPath}>Read the full issue <span aria-hidden="true">↗</span></Link>
                {latestChapters.length?<nav className={styles.editionTeaser} aria-label="Inside the latest edition"><span>IN THIS EDITION</span>{latestChapters.map((chapter,i)=><Link key={chapter.id} href={`${latest.canonicalPath}#${chapter.id}`}><small>{String(i+1).padStart(2,"0")}</small>{chapter.title}</Link>)}</nav>:null}
              </div>
              <div className={styles.leadMedia}>
                {latestCover ? <ImageLightbox src={latestCover} alt={latest.coverAlt || `${publicationDisplayTitle(latest.title)} cover`} caption={latest.coverAlt || "The current ZEN Weekly cover"} priority className={styles.coverArtwork} /> : <span className={styles.leadMediaEmpty} aria-hidden="true">ZEN Weekly</span>}
                <div className={styles.coverFolio}><span>{issueNumberLabel(latest) || "ZEN Weekly"} · The cover</span><Link href={latest.canonicalPath}>Enter this edition ↗</Link></div>
              </div>
            </article>
            <aside className={styles.archivePreview} aria-labelledby="archive-preview-heading">
              <p className={styles.archiveEyebrow}>Institutional record</p>
              <div className={styles.sectionTitle}>
                <h2 id="archive-preview-heading">From the archive</h2>
              </div>
              {archivePreview.length ? (
                <ol className={styles.archivePreviewList}>
                  {archivePreview.map((issue) => (
                    <li key={issue.id}>
                      <Link href={issue.canonicalPath}>
                        <span>
                          {publicationDisplayTitle(issue.title)}
                          <small>
                            {formatPublicationDate(issue.issueDate)}
                            {issueNumberLabel(issue) ? ` · ${issueNumberLabel(issue)}` : ""}
                          </small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className={styles.emptyIssue}>Earlier public issues will appear here when available.</p>
              )}
            </aside>
          </section>
        ) : (
          <section className={styles.unavailable} aria-labelledby="no-current-issue">
            <span aria-hidden="true">✦</span>
            <h1 id="no-current-issue">No current issue is published</h1>
            <p>The ZEN Weekly archive is available below. A new lead issue will appear here when Arsenal publishes it.</p>
          </section>
        )}

        <div className={styles.publicationStats} aria-label="The publication in numbers"><div><strong>{data.archive.total}</strong><span>Published editions</span></div><div><strong>{data.visuals.counts.all || 0}</strong><span>Images in the record</span></div><div><strong>{data.visuals.counts.infographic || 0}</strong><span>Infographics & explainers</span></div><p>Original thinking.<br /><em>A permanent public record.</em></p></div>

        {dispatchVisuals.length ? <section className={styles.issueDispatch} aria-labelledby="inside-edition"><div className={styles.sectionTitle}><div><p className={styles.archiveEyebrow}>A closer look</p><h2 id="inside-edition">Inside this edition.</h2></div><Link href={latest!.canonicalPath}>Read the complete story ↗</Link></div><div className={styles.dispatchGrid}>{dispatchVisuals.map((visual, index) => <figure key={visual.id}><ImageLightbox src={visual.url} alt={visual.alt} caption={visual.caption} /><figcaption><span>FIG. {String(index + 1).padStart(2, "0")}</span><p>{visual.caption || visual.alt}</p></figcaption></figure>)}</div></section> : null}

        <div className={styles.recentDailyGrid}>
          <section className={styles.recentIssues} aria-labelledby="recent-issues-heading">
            <div className={styles.sectionTitle}>
              <h2 id="recent-issues-heading">Recent issues</h2>
              <small>{recent.length ? `${recent.length} shown` : "Archive ledger"}</small>
            </div>
            {recent.length?<div className={styles.recentCardGrid}>{recent.map(issue=><article className={styles.issueCard} key={issue.id}><Link className={styles.issueCardMedia} href={issue.canonicalPath} aria-label={`Read ${publicationDisplayTitle(issue.title)}`}><IssueCover src={safePublicationImage(issue.coverUrl)} alt={issue.coverAlt||publicationDisplayTitle(issue.title)}/><span>{issueNumberLabel(issue)||"ZEN WEEKLY"}</span></Link><div className={styles.issueCardBody}><time dateTime={issue.issueDate}>{formatPublicationDate(issue.issueDate)}</time><h3><Link href={issue.canonicalPath}>{publicationDisplayTitle(issue.title)}</Link></h3>{issue.summary?<p>{issue.summary}</p>:null}<Link href={issue.canonicalPath}>Read this edition <span aria-hidden="true">↗</span></Link></div></article>)}</div>:<p className={styles.emptyIssue}>No previous public issues are available.</p>}

          </section>

          {data.daily ? (
            <section className={styles.dailyLane} id="zen-daily" aria-labelledby="zen-daily-heading">
              <div className={styles.dailyChronograph} aria-hidden="true">
                <span />
                <i />
                <b><BrandMark size={52} tone="light"/></b>
              </div>
              <div className={styles.sectionTitle}>
                <h2 id="zen-daily-heading">ZEN Daily</h2>
                <small>Current intelligence</small>
              </div>
              <p className={styles.dailyIssueDate}>
                <time dateTime={data.daily.issue.issueDate}>{formatPublicationDate(data.daily.issue.issueDate)}</time>
                {data.daily.issue.title !== "ZEN Daily" ? ` · ${data.daily.issue.title}` : ""}
              </p>
              {data.daily.items.length ? (
                <ol className={styles.dailyItems}>
                  {data.daily.items.map((item) => (
                    <li key={item.id}>
                      <h3>{item.title}</h3>
                      {item.summary ? <p>{item.summary}</p> : null}
                    </li>
                  ))}
                </ol>
              ) : <p>No public story summaries are available for this issue.</p>}
            </section>
          ) : null}
        </div>

        <section className={styles.visualArchiveSection} id="visual-archive" aria-labelledby="visual-archive-heading">
          <div className={styles.sectionTitle}>
            <h2 id="visual-archive-heading">Visual archive</h2>
            <small>Collected from the published record</small>
          </div>
          <p className={styles.archiveIntroduction}>The ideas, made visible. Explore original covers, infographics, and artwork from across ZEN Weekly. Every image leads back to its source edition.</p>
          <ZenWeeklyVisualArchive collection={data.visuals} />

        </section>

        <section className={styles.archiveSection} id="archive" aria-labelledby="archive-heading">
          <div className={styles.sectionTitle}>
            <h2 id="archive-heading">The archive</h2>
            <small>{data.archive.total} public {data.archive.total === 1 ? "issue" : "issues"}</small>
          </div>
          <p className={styles.archiveIntroduction}>The published ZEN Weekly record, ordered from the current edition through earlier issues.</p>
          <form className={styles.archiveControls} method="get" action="/zen-weekly">
            <label>
              <span>Search title or issue number</span>
              <input name="q" type="search" defaultValue={data.archive.query} placeholder="e.g. intelligence or 195" maxLength={80} />
            </label>
            <label>
              <span>Year</span>
              <input name="year" inputMode="numeric" pattern="[0-9]{4}" defaultValue={data.archive.year} placeholder="2026" maxLength={4} />
            </label>
            {data.visuals.page > 1 ? <input type="hidden" name="visualPage" value={data.visuals.page} /> : null}
            {data.visuals.filter !== "all" ? <input type="hidden" name="visual" value={data.visuals.filter} /> : null}
            <button type="submit">Search ledger</button>
            {(data.archive.query || data.archive.year) ? <Link href="/zen-weekly#archive">Clear</Link> : null}
          </form>
          {data.archive.issues.length ? (
            <ArchiveDisplay><div className={styles.archiveVolumes}>
              {archiveByYear.map(([year, issues]) => (
                <section className={styles.archiveVolume} aria-labelledby={`archive-year-${year}`} key={year}>
                  <header className={styles.archiveYear}>
                    <span>Year ledger</span>
                    <strong id={`archive-year-${year}`}>{year}</strong>
                    <small>{issues.length} {issues.length === 1 ? "edition" : "editions"}</small>
                  </header>
                  <ol className={styles.archiveList}>
                    {issues.map((issue) => {
                      const cover = safePublicationImage(issue.coverUrl);
                      return (
                        <li key={issue.id}>
                          <Link className={styles.archiveRow} href={issue.canonicalPath}>
                            <span className={styles.archivePlate}><IssueCover src={cover} alt={issue.coverAlt||publicationDisplayTitle(issue.title)}/></span>
                            <span className={styles.archiveDate}><time dateTime={issue.issueDate}>{formatPublicationDate(issue.issueDate)}</time></span>
                            <strong>{publicationDisplayTitle(issue.title)}</strong>
                            {issue.summary?<p className={styles.archiveSummary}>{issue.summary}</p>:null}
                            <small>{issueNumberLabel(issue) ?? "ZEN Weekly"}</small>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div></ArchiveDisplay>
          ) : <p className={styles.emptyIssue}>No public ZEN Weekly issues are available.</p>}
          {archivePageCount > 1 ? (
            <nav className={styles.archivePagination} aria-label="Archive pages">
              {data.archive.page > 1 ? <Link href={archiveHref(data.archive.page - 1)}>← Newer editions</Link> : <span />}
              <small>Page {data.archive.page} of {archivePageCount}</small>
              {data.archive.page < archivePageCount ? <Link href={archiveHref(data.archive.page + 1)}>Older editions →</Link> : <span />}
            </nav>
          ) : null}
        </section>

        <ExploreZEN/>
        <footer className={styles.publicationFooter}>
          <Link href="/">ZEN AI Co.</Link>
          <span aria-hidden="true"><BrandMark size={48} tone="light"/></span>
          <p><Link href="/about-zen">About ZEN</Link> · <Link href="/zen-ecosystem">Explore the ecosystem</Link></p>
        </footer>
      </div>
    </main>
  );
}
