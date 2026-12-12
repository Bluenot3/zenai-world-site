export const ZEN_CANONICAL_ORIGIN = "https://www.zenai.world";
export const ZEN_ORGANIZATION_ID = `${ZEN_CANONICAL_ORIGIN}/#organization`;
export const ZEN_WEBSITE_ID = `${ZEN_CANONICAL_ORIGIN}/#website`;

export const ZEN_HOMEPAGE_FAQS = [
  {
    question: "What is ZEN AI Co.?",
    answer:
      "ZEN AI Co. builds AI literacy programs for people and agentic systems, intelligent automation, and operating infrastructure for organizations.",
  },
  {
    question: "What is the AI Pioneer Program?",
    answer:
      "AI Pioneer is ZEN AI Co.'s project-based youth AI literacy program for ages 11–18. Learners move from foundational understanding to building and launching AI applications and preserving evidence of their work.",
  },
  {
    question: "What does ZEN AI Co. offer organizations?",
    answer:
      "ZEN's Smart Business Solutions combine custom AI agents, intelligent automation, systems integration, human approvals, and Arsenal Business Spaces around an organization's real work.",
  },
  {
    question: "Where can ZEN AI Co.'s work be verified?",
    answer:
      "Explore the AI Pioneer founding record in the ZEN Legacy Dossier, program images in the Field Archive, and published editions of ZEN Weekly.",
  },
] as const;

export const ZEN_ENTITY_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ZEN_ORGANIZATION_ID,
      name: "ZEN AI Co.",
      alternateName: "ZEN AI",
      url: `${ZEN_CANONICAL_ORIGIN}/`,
      logo: {
        "@type": "ImageObject",
        url: `${ZEN_CANONICAL_ORIGIN}/zen-mark.png`,
      },
      image: `${ZEN_CANONICAL_ORIGIN}/og.png`,
      description:
        "ZEN AI Co. builds AI literacy programs, custom agentic systems, intelligent automation, and Arsenal operating infrastructure.",
      foundingDate: "2023",
      foundingLocation: {
        "@type": "Place",
        name: "Washington, D.C., United States",
      },
      founder: {
        "@type": "Person",
        "@id": `${ZEN_CANONICAL_ORIGIN}/#alex-leschik`,
        name: "Alex Leschik",
        jobTitle: "Founder",
      },
      sameAs: [
        "https://github.com/Bluenot3",
        "https://www.linkedin.com/company/z3nai/",
        "https://x.com/ZEN_AGI",
        "https://www.youtube.com/@ZENAIML",
      ],
      knowsAbout: [
        "AI literacy",
        "Youth AI education",
        "Web3 literacy",
        "AI agents",
        "Intelligent automation",
        "Agentic systems",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "ZEN AI Co. capabilities",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Smart Business Solutions",
              description:
                "Custom agentic systems, intelligent automation, AI strategy, and systems integration for organizations.",
              url: `${ZEN_CANONICAL_ORIGIN}/business-solutions`,
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "AI Literacy Programs",
              description:
                "Project-based learning pathways for youth, families, educators, communities, and institutions.",
              url: `${ZEN_CANONICAL_ORIGIN}/programs`,
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "SoftwareApplication",
              name: "Arsenal",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              url: "https://arsenal.world/",
            },
          },
        ],
      },
    },
    {
      "@type": "WebSite",
      "@id": ZEN_WEBSITE_ID,
      name: "ZEN AI Co.",
      alternateName: "ZEN AI World",
      url: `${ZEN_CANONICAL_ORIGIN}/`,
      description:
        "The official public gateway for ZEN AI Co., Arsenal, AI Pioneer, Smart Business Solutions, public work, and proof.",
      inLanguage: "en-US",
      publisher: { "@id": ZEN_ORGANIZATION_ID },
    },
  ],
} as const;

export function zenHomepageStructuredData({
  title,
  description,
  image,
  includeFaq,
}: {
  title: string;
  description: string;
  image: string;
  includeFaq: boolean;
}) {
  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "WebPage",
      "@id": `${ZEN_CANONICAL_ORIGIN}/#webpage`,
      url: `${ZEN_CANONICAL_ORIGIN}/`,
      name: title,
      description,
      isPartOf: { "@id": ZEN_WEBSITE_ID },
      about: { "@id": ZEN_ORGANIZATION_ID },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: image,
      },
      inLanguage: "en-US",
    },
  ];

  if (includeFaq) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${ZEN_CANONICAL_ORIGIN}/#frequently-asked-questions`,
      url: `${ZEN_CANONICAL_ORIGIN}/#about-zen`,
      mainEntity: ZEN_HOMEPAGE_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function breadcrumbStructuredData(
  items: Array<{ name: string; url: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
