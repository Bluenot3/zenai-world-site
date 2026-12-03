import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublication } from "../content.server";
import { SitePageRenderer } from "../site-page-renderer";
import {
  ZEN_CANONICAL_ORIGIN,
  ZEN_ORGANIZATION_ID,
  breadcrumbStructuredData,
} from "../../seo-data";
import { StructuredData } from "../../structured-data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const publication = await getPublication((await params).slug);
  if (!publication) {
    return {
      title: "Page not found",
      robots: { index: false, follow: false },
    };
  }

  const title = publication.document.seo.title || publication.document.title;
  const description =
    publication.document.seo.description || publication.document.summary;
  const canonicalUrl = `${ZEN_CANONICAL_ORIGIN}/work/${publication.slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title,
      description,
      publishedTime: publication.publishedAt,
      modifiedTime: publication.updatedAt,
    },
  };
}

export default async function PublishedWorkPage({ params }: PageProps) {
  const { slug } = await params;
  const publication = await getPublication(slug);

  if (!publication) {
    notFound();
  }

  const canonicalUrl = `${ZEN_CANONICAL_ORIGIN}/work/${publication.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${canonicalUrl}#article`,
    headline: publication.document.title,
    description: publication.document.summary,
    datePublished: publication.publishedAt,
    dateModified: publication.updatedAt,
    mainEntityOfPage: canonicalUrl,
    url: canonicalUrl,
    author: { "@id": ZEN_ORGANIZATION_ID },
    publisher: { "@id": ZEN_ORGANIZATION_ID },
  };
  const breadcrumbs = breadcrumbStructuredData([
    { name: "ZEN AI Co.", url: `${ZEN_CANONICAL_ORIGIN}/` },
    { name: "Public Work", url: `${ZEN_CANONICAL_ORIGIN}/work` },
    { name: publication.document.title, url: canonicalUrl },
  ]);

  return (
    <>
      <StructuredData id="zen-publication-data" data={structuredData} />
      <StructuredData id="zen-publication-breadcrumbs" data={breadcrumbs} />
      <SitePageRenderer
        document={publication.document}
        slug={publication.slug}
        publishedAt={publication.publishedAt}
      />
    </>
  );
}
