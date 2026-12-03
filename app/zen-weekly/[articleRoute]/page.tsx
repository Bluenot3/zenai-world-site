import BrandMark from "../../components/zen/BrandMark";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ArticleTools } from "../article-tools";
import { ImageLightbox } from "../image-lightbox";
import {
  parseZenWeeklyArticleRoute,
  publicationDescription,
  publicationReadingMinutes,
} from "../publication";
import { getZenWeeklyArticle,type ZenWeeklyArticleResult } from "../publication.server";
import {ReadingGuide} from "../reading-guide";
import {publicationOutline} from "../editorial";
import {extractZenPublicationVisuals} from "../publication";
import {IssueCover} from "../issue-cover";
import ExploreZEN from "../../components/zen/ExploreZEN";
import {
  formatPublicationDate,
  issueNumberLabel,
  publicationDisplayTitle,
  PublicationUnavailable,
  safePublicationImage,
  ZenPublicationBlocks,
  ZenWeeklyMasthead,
} from "../publication-renderer";
import styles from "../zen-weekly.module.css";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ articleRoute: string }>;
};

const canonicalHost = "https://www.zenai.world";
const sentinelIssueId = "3d64f3e5-2906-4029-a977-b547346ed66f";
const sentinelSourceUrl = "https://zen-sentinel-source.zenagi.chatgpt.site";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const id = parseZenWeeklyArticleRoute((await params).articleRoute);
  if (!id) return { title: "Issue not found", robots: { index: false, follow: false } };
  const result = await getZenWeeklyArticle(id);
  if (!result.available || !result.article) {
    return {
      title: result.available ? "Issue not found" : "ZEN Weekly",
      robots: { index: false, follow: false },
    };
  }

  const article = result.article;
  const canonicalUrl = `${canonicalHost}${article.canonicalPath}`;
  const description = publicationDescription(article);
  const image = safePublicationImage(article.coverUrl);
  return {
    title: article.title,
    description,
    authors: article.byline ? [{ name: article.byline }] : undefined,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      siteName: "ZEN AI Co.",
      title: article.title,
      description,
      url: canonicalUrl,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt ?? article.publishedAt ?? undefined,
      authors: article.byline ? [article.byline] : undefined,
      section: article.category || undefined,
      tags: article.tags.length ? article.tags : undefined,
      images: image ? [{ url: image, alt: article.coverAlt || article.title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: article.title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ZenWeeklyArticlePage({ params }: PageProps) {
  const route = (await params).articleRoute;
  const id = parseZenWeeklyArticleRoute(route);
  if (!id) notFound();
  const result = await getZenWeeklyArticle(id);
  if (!result.available) return <PublicationUnavailable article />;
  if (!result.article) notFound();

  const article = result.article;
  const preferredRoute = article.canonicalPath.split("/").at(-1);
  if (preferredRoute && route !== preferredRoute) redirect(article.canonicalPath);
  return <ZenWeeklyArticle result={result}/>;
}

export function ZenWeeklyArticle({result}:{result:ZenWeeklyArticleResult}){
  if(!result.available||!result.article)return <PublicationUnavailable article/>;
  const article=result.article;
  const canonicalUrl = `${canonicalHost}${article.canonicalPath}`;
  const cover = safePublicationImage(article.coverUrl);
  const readingMinutes = publicationReadingMinutes(article.sections);
  const chapters=publicationOutline(article.sections);
  const visuals=extractZenPublicationVisuals(article,article.sections);
  const displayTitle=publicationDisplayTitle(article.title);
  const previousIssue = result.previousIssue;
  const nextIssue = result.nextIssue;
  const description = publicationDescription(article);
  const structuredData = article.publishedAt
    ? {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: article.title,
        description,
        datePublished: article.publishedAt,
        mainEntityOfPage: canonicalUrl,
        dateModified: article.updatedAt ?? article.publishedAt,
        url: canonicalUrl,
        image: cover || undefined,
        articleSection: article.category || undefined,
        keywords: article.tags.length ? article.tags.join(", ") : undefined,
        author: article.byline ? { "@type": "Person", name: article.byline } : undefined,
        publisher: { "@type": "Organization", name: "ZEN AI Co.", url: canonicalHost },
      }
    : null;

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ZEN AI Co.", item: canonicalHost },
      { "@type": "ListItem", position: 2, name: "ZEN Weekly", item: `${canonicalHost}/zen-weekly` },
      {
        "@type": "ListItem",
        position: 3,
        name: publicationDisplayTitle(article.title),
        item: canonicalUrl,
      },
    ],
  };
  return (
    <main id="zen-main-content" tabIndex={-1} className={styles.publicationPage}>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <ZenWeeklyMasthead issue={article} compact />
      <nav className={styles.articleNav} aria-label="Issue navigation">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData).replace(/</g, "\\u003c") }}
      />
        <Link href="/zen-weekly">← Return to ZEN Weekly</Link>
        <div className={styles.articleNavCenter}>
          {previousIssue ? <Link href={previousIssue.canonicalPath}>← Previous issue</Link> : <span />}
          {nextIssue ? <Link href={nextIssue.canonicalPath}>Next issue →</Link> : <span />}
        </div>
        <ArticleTools canonicalUrl={canonicalUrl} issueId={article.id} title={article.title} />
      </nav>

      <article className={styles.articleStory}>
        <header className={styles.articleHero} data-cover={Boolean(cover)} id="weekly-article-opening" tabIndex={-1}>
          <div className={styles.articleHeroCopy}>
            <div className={styles.articleDateline}><span>{article.category || "Long-form intelligence"}</span><span>{issueNumberLabel(article)||"ZEN Weekly"}</span></div>
            <h1 className={styles.articleTitle} data-long={displayTitle.length>85}>{displayTitle}</h1>
            {article.summary?<p className={styles.articleSummary}>{article.summary}</p>:null}
            <div className={styles.articleAuthor}><BrandMark size={36}/><div><strong>{article.byline||"ZEN AI Co."}</strong><span><time dateTime={article.issueDate}>{formatPublicationDate(article.issueDate)}</time>{readingMinutes?` · ${readingMinutes} min read`:""}</span></div></div>
            {article.tags.length?<ul className={styles.articleTags} aria-label="Article topics">{article.tags.map(tag=><li key={tag}>{tag}</li>)}</ul>:null}
            <a className={styles.beginReading} href="#weekly-reading-content">Begin reading <span aria-hidden="true">↓</span></a>
            {article.id === sentinelIssueId ? (
              <aside className={styles.issueCompanion} aria-label="Issue 200 companion resource">
                <span>Companion resource</span>
                <a href={sentinelSourceUrl}>ZEN Sentinel source code <span aria-hidden="true">↗</span></a>
                <p>Download the dashboard source and find setup and contribution instructions.</p>
              </aside>
            ) : null}
          </div>
          {cover?<figure className={styles.articleLead}><ImageLightbox src={cover} alt={article.coverAlt||displayTitle} caption={article.coverAlt} priority/><figcaption><span>COVER / {issueNumberLabel(article)||"ZEN WEEKLY"}</span>{article.coverAlt?<p>{article.coverAlt}</p>:null}<small>Expand to inspect the complete artwork ↗</small></figcaption></figure>:null}
        </header>
        <div className={styles.articleFolio}><span>THE LONG READ</span><span>{chapters.length?`${chapters.length} reading ${chapters.length===1?"chapter":"chapters"}`:"Original editorial"}</span>{visuals.length?<span>{visuals.length} published {visuals.length===1?"visual":"visuals"}</span>:null}<span>ZEN AI CO. / PUBLIC KNOWLEDGE</span></div>
        <div className={styles.articleReadingShell}>
          <aside className={styles.articleRail} aria-label="Reading guide">
            <ReadingGuide chapters={chapters}/>
            <div className={styles.readerRecord}><span>THE PUBLIC RECORD</span><strong>{issueNumberLabel(article)??"ZEN Weekly"}</strong><time dateTime={article.issueDate}>{formatPublicationDate(article.issueDate)}</time><Link href="/zen-weekly#archive">Explore every edition ↗</Link></div>
          </aside>
          <div className={styles.articleColumn}><ZenPublicationBlocks article={article}/><footer className={styles.articleEndnote} id="weekly-endnote"><BrandMark size={38}/><div><span>END OF EDITION</span><h2>The conversation continues.</h2><p>Continue through the ZEN Weekly archive, explore the company behind the publication, or bring an idea into practice.</p><nav><Link href="/zen-weekly#archive">Explore the archive ↗</Link><Link href="/about-zen">Meet ZEN AI Co. ↗</Link><a href="#weekly-article-opening">Back to the overview ↑</a></nav></div></footer></div>
        </div>
      </article>

      {(previousIssue||nextIssue)?<section className={styles.relatedEditions} aria-labelledby="continue-reading"><header><p>CONTINUE YOUR READING</p><h2 id="continue-reading">Another perspective.</h2><Link href="/zen-weekly#archive">The complete archive ↗</Link></header><div>{[previousIssue,nextIssue].filter((issue):issue is NonNullable<typeof issue>=>Boolean(issue)).map(issue=><article className={styles.relatedEdition} key={issue.id}><Link href={issue.canonicalPath} aria-label={`Read ${publicationDisplayTitle(issue.title)}`}><IssueCover src={safePublicationImage(issue.coverUrl)} alt={issue.coverAlt||publicationDisplayTitle(issue.title)}/></Link><div><small>{issueNumberLabel(issue)||"ZEN Weekly"} · {formatPublicationDate(issue.issueDate)}</small><h3><Link href={issue.canonicalPath}>{publicationDisplayTitle(issue.title)}</Link></h3>{issue.summary?<p>{issue.summary}</p>:null}<Link href={issue.canonicalPath}>Read this edition ↗</Link></div></article>)}</div></section>:null}
      <ExploreZEN/>

      <footer className={styles.publicationFooter}>
        <Link href="/">ZEN AI Co.</Link>
        <span aria-hidden="true"><BrandMark size={48} tone="light"/></span>
        <p><Link href="/about-zen">About ZEN</Link> · <Link href="/zen-ecosystem">Explore the ecosystem</Link></p>
      </footer>
    </main>
  );
}
