import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ManagedZenPageRenderer } from "../managed-page-renderer";
import {
  getManagedZenPage,
  listManagedZenNavigation,
} from "../managed-pages.server";
import { getManagedZenResources } from "../managed-resources.server";
import {
  ZEN_CANONICAL_ORIGIN,
  ZEN_ORGANIZATION_ID,
  breadcrumbStructuredData,
} from "../seo-data";
import { StructuredData } from "../structured-data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getManagedZenPage((await params).slug);
  if (!page) {
    return {
      title: "Page not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: page.title,
    description: page.description || undefined,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      type: "website",
      url: `${ZEN_CANONICAL_ORIGIN}/${page.slug}`,
      title: `${page.title} | ZEN AI Co.`,
      description: page.description || undefined,
    },
  };
}

export default async function ManagedZenWorldPage({ params }: PageProps) {
  const { slug } = await params;
  const [page, navigation] = await Promise.all([
    getManagedZenPage(slug),
    listManagedZenNavigation(),
  ]);

  if (!page) notFound();
  const resources = await getManagedZenResources(page);
  const canonicalUrl = `${ZEN_CANONICAL_ORIGIN}/${page.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: page.title,
    description: page.description || undefined,
    dateModified: page.updatedAt || undefined,
    about: { "@id": ZEN_ORGANIZATION_ID },
  };
  const breadcrumbs = breadcrumbStructuredData([
    { name: "ZEN AI Co.", url: `${ZEN_CANONICAL_ORIGIN}/` },
    { name: page.title, url: canonicalUrl },
  ]);

  return (
    <>
      <StructuredData id="zen-managed-page-data" data={structuredData} />
      <StructuredData id="zen-managed-page-breadcrumbs" data={breadcrumbs} />
      <ManagedZenPageRenderer page={page} navigation={navigation} resources={resources} />
    </>
  );
}
