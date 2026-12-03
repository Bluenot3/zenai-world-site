import type { Metadata } from "next";
import { ManagedZenPageRenderer } from "./managed-page-renderer";
import { hasRenderableManagedZenPage } from "./managed-pages";
import {
  getManagedZenHome,
  listManagedZenNavigation,
} from "./managed-pages.server";
import { getManagedZenResources, getZenHomepageResources } from "./managed-resources.server";
import { zenHomepageStructuredData } from "./seo-data";
import ZenHub from "./zen-hub";
import { getZenSiteControl } from "./site-control.server";
import { StructuredData } from "./structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getZenSiteControl();
  const title = seo.title === "ZEN AI Co. | Intelligence Into Capability"
    ? "ZEN AI Co. | AI Literacy Programs & Agentic Systems"
    : seo.title;
  const description = seo.description === "ZEN AI Co. builds Smart Business Solutions and landmark AI and Web3 literacy Programs."
    ? "Explore ZEN AI Co.'s youth AI literacy programs, custom agentic systems, intelligent automation, Arsenal platform, and public proof."
    : seo.description;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: seo.canonical },
    openGraph: {
      type: "website",
      url: seo.canonical,
      siteName: "ZEN AI Co.",
      locale: "en_US",
      title,
      description,
      images: [{ url: seo.ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [seo.ogImage],
    },
  };
}

export default async function Home() {
  const [managedHome, managedNavigation, siteControl] = await Promise.all([
    getManagedZenHome(),
    listManagedZenNavigation(),
    getZenSiteControl(),
  ]);
  const hasManagedHome = hasRenderableManagedZenPage(managedHome);
  const structuredData = zenHomepageStructuredData({
    title: siteControl.seo.title === "ZEN AI Co. | Intelligence Into Capability"
      ? "ZEN AI Co. | AI Literacy Programs & Agentic Systems"
      : siteControl.seo.title,
    description:
      siteControl.seo.description === "ZEN AI Co. builds Smart Business Solutions and landmark AI and Web3 literacy Programs."
        ? "Explore ZEN AI Co.'s youth AI literacy programs, custom agentic systems, intelligent automation, Arsenal platform, and public proof."
        : siteControl.seo.description,
    image: siteControl.seo.ogImage,
    includeFaq: !hasManagedHome,
  });

  if (hasManagedHome) {
    const resources = await getManagedZenResources(managedHome);
    return (
      <>
        <StructuredData id="zen-homepage-data" data={structuredData} />
        <ManagedZenPageRenderer
          page={managedHome}
          navigation={managedNavigation}
          resources={resources}
        />
      </>
    );
  }

  const homepageResources = await getZenHomepageResources(siteControl.homepage);
  return (
    <>
      <StructuredData id="zen-homepage-data" data={structuredData} />
      <ZenHub
        managedNavigation={managedNavigation}
        siteControl={siteControl}
        resources={homepageResources}
      />
    </>
  );
}
