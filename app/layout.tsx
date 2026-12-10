import type { Metadata } from "next";
import { ZEN_CANONICAL_ORIGIN, ZEN_ENTITY_GRAPH } from "./seo-data";
import { ZenSiteAnalytics } from "./site-analytics";
import { ZenSiteAnnouncementBanner } from "./site-announcement-banner";
import { listVisibleZenSiteAnnouncements } from "./site-announcements.server";
import { getZenSiteControl } from "./site-control.server";
import { StructuredData } from "./structured-data";
import { ZenFunnelTracker } from "./zen-funnel-tracker";
import { SkipToContent } from "./skip-to-content";
import "./globals.css";
import "./treasury-chrome.css";
import "./site-runtime.css";

export const metadata: Metadata = {
    metadataBase: new URL(ZEN_CANONICAL_ORIGIN),
    applicationName: "ZEN AI Co.",
    title: {
      default: "ZEN AI Co. | AI Literacy Programs & Agentic Systems",
      template: "%s | ZEN AI Co.",
    },
    description:
      "Explore ZEN AI Co.'s youth AI literacy programs, custom agentic systems, intelligent automation, Arsenal platform, and public proof.",
    authors: [{ name: "ZEN AI Co.", url: ZEN_CANONICAL_ORIGIN }],
    creator: "ZEN AI Co.",
    publisher: "ZEN AI Co.",
    category: "Artificial intelligence and education",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: "/media/zen-icon-white-v3-64.png",
      shortcut: "/media/zen-icon-white-v3-64.png",
      apple: "/media/zen-icon-white-v3-180.png",
    },
    openGraph: {
      type: "website",
      siteName: "ZEN AI Co.",
      locale: "en_US",
      url: `${ZEN_CANONICAL_ORIGIN}/`,
      title: "ZEN AI Co. | AI Literacy Programs & Agentic Systems",
      description:
        "Youth AI literacy programs, custom agentic systems, intelligent automation, Arsenal, and public proof from ZEN AI Co.",
      images: [
        {
          url: "/og.png",
          width: 1672,
          height: 941,
          alt: "ZEN AI Co. — the first youth AI literacy program in United States history.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "ZEN AI Co. | AI Literacy Programs & Agentic Systems",
      description:
        "Youth AI literacy programs, agentic systems, intelligent automation, Arsenal, and public proof.",
      images: ["/og.png"],
    },
  };

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [announcements, siteControl] = await Promise.all([
    listVisibleZenSiteAnnouncements(),
    getZenSiteControl(),
  ]);
  const campaignAnnouncement = siteControl.campaignAnnouncementId
    ? announcements.find((item) => item.id === siteControl.campaignAnnouncementId)
    : undefined;
  const orderedAnnouncements = campaignAnnouncement
    ? [campaignAnnouncement, ...announcements.filter((item) => item.id !== campaignAnnouncement.id)]
    : announcements;
  const visibleAnnouncements = siteControl.homepage.announcementEnabled
    ? orderedAnnouncements
    : [];

  return (
    <html lang="en">
      <head>
        <meta name="business-profile-verification" content="zZ9wZuaH0uzNTk2mTGG3gzZGnqAFjrU6k4UsMg-lEJU" />
        <link rel="preload" href="/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <SkipToContent />
        <StructuredData id="zen-entity-graph" data={ZEN_ENTITY_GRAPH} />
        <ZenSiteAnalytics />
        <ZenFunnelTracker />
        <ZenSiteAnnouncementBanner announcements={visibleAnnouncements} />
        {children}
      </body>
    </html>
  );
}
