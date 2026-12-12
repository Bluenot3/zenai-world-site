import homeStylesUrl from "./home-styles.css?url";
import type { CSSProperties } from "react";
import Image from "./site-image";
import Link from "next/link";
import { HomeNavigation, MapButton } from "./home-navigation";
import HomeEffects from "./home-effects";
import ValueBento from "./value-bento";
import BrandFilm from "./brand-film";
import TheGap from "./the-gap";
import { homepageMessage, homepageHeadlineLines } from "../lib/homepage-messaging";
import FlowSculpture, { FlowSculptureMaterials } from "./flow-sculptures";
import GuillocheField from "./guilloche-field";
import { ARSENAL_GATEWAY_LINKS, ZEN_DESTINATIONS, buildZenDestinationUrl, type ZenDestinationKey } from "../lib/program-access-links";
import {
  EMPTY_MANAGED_ZEN_RESOURCES,
  type ManagedZenComponentResources,
} from "./managed-component-renderer";
import { defaultZenSiteControl, type ZenSiteControl } from "./site-control";
import { ZEN_HOMEPAGE_FAQS } from "./seo-data";
import ArsenalProductStage from "./arsenal-product-stage";
import SealLightwork from "./seal-lightwork";
import CompanyPortfolio from "./company-portfolio";
import GatewayExpansion from "./gateway-expansion";
import ExploreZEN from "./components/zen/ExploreZEN";
import HeritageArchive from "./heritage-archive";
import PresidentialRecognition from "./presidential-recognition";
import NationalFirstMonument from "./national-first-monument";
import SovereignContribution from "./sovereign-contribution";
import CapabilityArt, { ZenMark, ZenSeal } from "./capability-art";
import {
  managedZenHref,
  managedZenNavigationFor,
  type ManagedZenNavigationItem,
} from "./managed-pages";

const LINKS = {
  arsenal: "https://arsenal.world",
  businessSolutions: ARSENAL_GATEWAY_LINKS.business,
  build: ARSENAL_GATEWAY_LINKS.build,
  programs: "/programs",
  weekly: "/zen-weekly",
  pioneer: "https://arsenal.world/programs/pioneer",
  vanguard: "https://arsenal.world/programs/vanguard",
  partner: ARSENAL_GATEWAY_LINKS.partner,
  work: "/work",
  accomplishments: "/work?category=accomplishments",
  initiatives: "/work?category=initiatives",
  partners: "/work?category=partners",
  knowledge: "/work?category=knowledge",
  start: "/start",
  constitution: "/ai-literacy-constitution",
  legacyDossier: "/legacy-dossier",
  gallery: "/gallery",
  github: "https://github.com/Bluenot3",
  linkedin: "https://www.linkedin.com/company/z3nai/",
  x: "https://x.com/ZEN_AGI",
  youtube: "https://www.youtube.com/@ZENAIML",
  contact:
    "/contact",
} as const;

const ROUTES = [
  {
    index: "01",
    verb: "Build",
    title: "Build with Arsenal",
    detail:
      "Turn your documents, knowledge, and tools into useful agents and workflows in Arsenal.",
    href: LINKS.build,
    destinationKey: "ARSENAL_BUILD" as ZenDestinationKey,
    signal: "For builders",
    tone: "violet",
  },
  {
    index: "02",
    verb: "Transform",
    title: "Transform a Business",
    detail:
      "Explore custom AI applications and automation built around the way your team works.",
    href: LINKS.businessSolutions,
    destinationKey: "BUSINESS_TRANSFORM" as ZenDestinationKey,
    signal: "Smart Business Solutions",
    tone: "emerald",
  },
  {
    index: "03",
    verb: "Learn",
    title: "Explore Programs",
    detail:
      "Learn AI through practical projects, with pathways for young people, adults, and organizations.",
    href: LINKS.programs,
    destinationKey: "PROGRAMS" as ZenDestinationKey,
    signal: "For learners & educators",
    tone: "aqua",
  },
  {
    index: "04",
    verb: "Partner",
    title: "Partner with ZEN",
    detail:
      "Shape a learning program or initiative for your school, company, or community.",
    href: LINKS.partner,
    destinationKey: "PARTNER" as ZenDestinationKey,
    signal: "For organizations & communities",
    tone: "gold",
  },
] as const;


const LEDGER = [
  {
    heading: "Learn",
    copy: "AI literacy pathways for youth and adults",
    links: [
      ["AI Pioneer", LINKS.pioneer],
      ["Vanguard", LINKS.vanguard],
      ["ZEN Weekly", LINKS.weekly],
    ],
  },
  {
    heading: "Build",
    copy: "Agentic systems for organizations",
    links: [
      ["Business Solutions", LINKS.businessSolutions],
      ["Arsenal", LINKS.arsenal],
      ["ZEN GitHub", LINKS.github],
      ["Compute Intelligence", "/compute-intelligence"],
    ],
  },
  {
    heading: "Prove",
    copy: "Evidence that travels",
    links: [
      ["Legacy dossier", LINKS.legacyDossier],
      ["AI Pioneer · Outcomes explorer", "/pioneer-outcomes"],
      ["U.S. Youth Access Atlas", "/pioneer-outcomes/data#why"],
      ["Field archive", LINKS.gallery],
      ["Accomplishments", LINKS.accomplishments],
      ["Public work", LINKS.work],
      ["Knowledge", LINKS.knowledge],
    ],
  },
  {
    heading: "Connect",
    copy: "Activate your ZEN identity",
    links: [
      ["Start with ZEN", LINKS.start],
      ["Support ZEN", "#contribute"],
      ["AI Literacy Constitution", LINKS.constitution],
      ["Partner with ZEN", LINKS.partner],
      ["Partnerships", LINKS.partners],
      ["Our team", "#team"],
      ["About ZEN", "/about-zen"],
      ["The ecosystem", "/zen-ecosystem"],
      ["Contact", LINKS.contact],
      ["LinkedIn", LINKS.linkedin],
      ["YouTube", LINKS.youtube],
      ["X / Twitter", LINKS.x],
    ],
  },
] as const;

function externalLinkProps(href: string) {
  return href.startsWith("https://")
    ? ({ target: "_blank", rel: "noopener noreferrer" } as const)
    : {};
}


function ZenCornerLogo({ position }: { position: "tl" | "tr" }) {
  return (
    <span className={`corner corner--${position} corner--brand`} aria-hidden="true">
      <Image
        className="corner-brand-logo"
        src="/zen-brand-logo-stencil.png"
        alt=""
        width={46}
        height={46}
        draggable={false}
        unoptimized
      />
    </span>
  );
}

function SpectralTreasuryThread() {
  // Purely decorative kinetic forms; no captions, status, or activity claims.
  const sculptures = [
    { kind: "gyroscope", period: 18 },
    { kind: "strata", period: 12 },
    { kind: "prism", period: 16 },
    { kind: "iris", period: 24 },
    { kind: "ribbon", period: 20 },
    { kind: "constellation", period: 14 },
  ] as const;
  const chainPath = (direction: number) => Array.from({ length: 6 }, (_, index) => {
    const y = index * 100;
    const outer = 50 + direction * 26;
    const inner = 50 - direction * 26;
    return `C${outer} ${y + 15} ${outer} ${y + 35} 50 ${y + 50} C${inner} ${y + 65} ${inner} ${y + 85} 50 ${y + 100}`;
  }).join(" ");
  return (
    <div className="security-thread" aria-hidden="true">
      <FlowSculptureMaterials />
      <span className="security-thread__cipher" />
      <span className="security-thread__prism" />
      <div className="security-thread__pipeline">
        <div className="security-thread__stream">
          {[0, 1].map((copy) => (
            <div className="security-thread__cycle" key={copy}>
              <svg className="security-thread__chain" viewBox="0 0 100 600" preserveAspectRatio="none" focusable="false">
                <path className="security-thread__chain-spine" d="M50 0V600" vectorEffect="non-scaling-stroke" />
                {[1, -1].map(direction => <g key={direction}>
                  <path className="security-thread__chain-rail" data-lane={direction} d={`M50 0 ${chainPath(direction)}`} vectorEffect="non-scaling-stroke" />
                  <path className="security-thread__chain-signal" data-lane={direction} d={`M50 0 ${chainPath(direction)}`} pathLength={600} vectorEffect="non-scaling-stroke" />
                </g>)}
              </svg>
              {sculptures.map((sculpture, index) => (
                <div className="security-thread__slot" key={sculpture.kind}>
                  <span className="security-thread__packet" style={{
                    "--artifact-phase": `${index * -2.7}s`,
                    "--artifact-period": `${sculpture.period}s`,
                  } as CSSProperties}>
                    <span className="security-thread__artifact">
                      <span className="security-thread__socket" />
                      <span className="security-thread__aura" />
                      <FlowSculpture kind={sculpture.kind} />
                    </span>
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <span className="security-thread__pulse security-thread__pulse--a" />
        <span className="security-thread__pulse security-thread__pulse--b" />
      </div>
    </div>
  );
}

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="ZEN AI Co. home">
      <span className="brand-mark">
        <Image
          src="/zen-brand-logo-stencil.png"
          alt=""
          width={42}
          height={42}
          unoptimized
          priority
        />
      </span>
      <span>
        <strong>ZEN AI Co.</strong>
        <small>Intelligence · Infrastructure · Proof</small>
      </span>
    </a>
  );
}

function RouteMark({ index }: { index: string }) {
  return (
    <span className="route-mark" aria-hidden="true">
      <span>{index}</span>
    </span>
  );
}


function CurrencyRail({
  chapter,
  title,
  code,
}: {
  chapter: string;
  title: string;
  code: string;
}) {
  return (
    <div className="currency-rail" data-motion-scope aria-hidden="true">
      <span className="currency-rail__chapter">{chapter}</span>
      <div className="currency-rail__track">
        <span>{title}</span>
        <i />
        <span>ZEN AI CO.</span>
        <i />
        <span>{code}</span>
        <i />
        <span>{title}</span>
        <i />
        <span>ZEN AI CO.</span>
        <i />
        <span>{code}</span>
      </div>
      <span className="currency-rail__register">◈</span>
    </div>
  );
}


export default function ZenHub({
  managedNavigation = [],
  siteControl = defaultZenSiteControl(),
  resources = EMPTY_MANAGED_ZEN_RESOURCES,
}: {
  managedNavigation?: ManagedZenNavigationItem[];
  siteControl?: ZenSiteControl;
  resources?: ManagedZenComponentResources;
}) {
  const homepage = homepageMessage(siteControl.homepage);
  const campaignContext = siteControl.campaignAttributionTag
    ? { campaign: siteControl.campaignAttributionTag }
    : {};
  const arsenalBuildHref = buildZenDestinationUrl(
    "ARSENAL_BUILD",
    campaignContext,
  );
  const primaryHref = buildZenDestinationUrl(
    homepage.primaryDestination,
    campaignContext,
  );
  const secondaryHref = buildZenDestinationUrl(
    homepage.secondaryDestination,
    campaignContext,
  );
  const finalHref = buildZenDestinationUrl(
    homepage.finalDestination,
    campaignContext,
  );
  const sectionPosition = (section: keyof typeof homepage.sectionVisibility) => {
    const position = homepage.sectionOrder.indexOf(section);
    return position < 0 ? homepage.sectionOrder.length : position;
  };
  const featuredMedia = homepage.featuredMediaId
    ? resources.mediaById[homepage.featuredMediaId]
    : undefined;
  const selectedClaims = Object.values(resources.claimsByKey);
  const [headlineLead, headlineRemainder] = homepageHeadlineLines(homepage.headline);
  const managedHeaderItems = managedZenNavigationFor(
    managedNavigation,
    "header",
  );
  const managedFooterItems = managedZenNavigationFor(
    managedNavigation,
    "footer",
  );


  return (
    <HomeNavigation ledger={LEDGER} managedNavigation={managedNavigation}>
    <main id="zen-main-content" tabIndex={-1} className="site-shell home-refined">
      <link rel="stylesheet" href={homeStylesUrl} precedence="zen-home" />
      <HomeEffects />
      <GuillocheField />
      <div className="living-gradient" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="hologram-wash" aria-hidden="true" />
      <div className="treasury-fiber-field" aria-hidden="true" />

      <header className="topbar">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary">
          <a href={homepage.sectionVisibility.programs ? "#national-first" : "/legacy-dossier"}>U.S. First</a>
          <a href={LINKS.businessSolutions} data-zen-destination-key="BUSINESS_TRANSFORM" data-zen-cta="header-business">Business Solutions</a>
          <a href="/programs">Programs</a>
          <a href="/pioneer-outcomes/data#why">U.S. Access Atlas</a>
          <a href={LINKS.weekly}>ZEN Weekly</a>
          {managedHeaderItems.map((item) => (
            <a href={managedZenHref(item.slug)} key={item.id}>
              {item.navLabel}
            </a>
          ))}
        </nav>
        <div className="topbar-actions">
          <a className="topbar-weekly" href={LINKS.weekly} aria-label="ZEN Weekly"><span className="topbar-weekly-prefix">ZEN&nbsp;</span>Weekly</a>
          <MapButton className="map-button">
            <span className="menu-mark" aria-hidden="true"><i /><i /></span>
            Explore
          </MapButton>
          <a
            className="primary-button primary-button--small"
            href={LINKS.start}
          >
            Start with ZEN
          </a>
        </div>
        <div className="reading-progress" aria-hidden="true"><span /></div>
      </header>

      <section id="top" className="hero" data-motion-scope data-motion-visible="true">
        <div className="note-frame" aria-hidden="true">
          <ZenCornerLogo position="tl" />
          <ZenCornerLogo position="tr" />
        </div>
        <SpectralTreasuryThread />

        <div className="hero-seal-stage">
          <a className="mobile-heritage-claim"
            href={homepage.sectionVisibility.programs ? "#national-first" : "/legacy-dossier"}
            aria-label="1st youth AI literacy program in United States history. Explore the founding record.">
            <span className="mobile-heritage-claim__ordinal" aria-hidden="true"><span className="gold-first gold-first--hero">1st</span></span>
            <span className="mobile-heritage-claim__title">youth AI literacy program</span>
            <span className="mobile-heritage-claim__history">in United States history</span>
          </a>
          <div className="sovereign-seal sovereign-seal--modelled" data-optical aria-label="ZEN capability seal">
            <Image
              className="seal-material"
              src="/zen-treasury-seal-v2.png"
              alt=""
              aria-hidden="true"
              width={1254}
              height={1254}
              sizes="(max-width: 760px) min(82vw, 360px), (max-width: 1417px) 38vw, 535px"
              priority
            />
            <span className="optical-sheen" aria-hidden="true" />
            <div className="seal-spectrum" aria-hidden="true" />
            <div className="seal-orbit seal-orbit--outer" aria-hidden="true" />
            <div className="seal-orbit seal-orbit--inner" aria-hidden="true" />
            <SealLightwork />
            <div className="holiday-wreath" aria-hidden="true">
              <img
                src="/media/holiday/crystal-wreath-768.webp"
                srcSet="/media/holiday/crystal-wreath-384.webp 384w, /media/holiday/crystal-wreath-768.webp 768w, /media/holiday/crystal-wreath-1152.webp 1152w"
                sizes="(max-width: 760px) min(94vw, 410px), min(42vw, 582px)"
                width={768}
                height={768}
                alt=""
                decoding="async"
              />
            </div>
            <div className="seal-type seal-type--top" aria-hidden="true">
              SOVEREIGN INTELLIGENCE
            </div>
            <div className="seal-type seal-type--bottom" aria-hidden="true">
              BUILD · VERIFY · ADVANCE
            </div>
            <a
              className="seal-core"
              href={LINKS.arsenal}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enter Arsenal"
            >
              <Image
                src="/zen-mark.png"
                alt="ZEN AI Co."
                width={170}
                height={170}
                sizes="(max-width: 760px) 36vw, (max-width: 1417px) 16vw, 215px"
                unoptimized
                priority
              />
              <span>Enter Arsenal</span>
            </a>
            <span className="seal-star seal-star--one" aria-hidden="true">
              ✦
            </span>
            <span className="seal-star seal-star--two" aria-hidden="true">
              ✦
            </span>
          </div>
        </div>

        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">
            <span className="deco-star" aria-hidden="true">★</span>
            {homepage.eyebrow}
          </span>
          <h1>{headlineLead}{" "}<span>{headlineRemainder}</span></h1>
          <p>{homepage.subheadline}</p>
          <div className="hero-actions">
            <a className="primary-button" href={primaryHref}
              data-zen-destination-key={homepage.primaryDestination}
              data-zen-cta="homepage-hero-primary"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}>
              {ZEN_DESTINATIONS[homepage.primaryDestination].label}
            </a>
            <a className="secondary-button" href={secondaryHref}
              data-zen-destination-key={homepage.secondaryDestination}
              data-zen-cta="homepage-hero-secondary"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}>
              {ZEN_DESTINATIONS[homepage.secondaryDestination].label}
            </a>
            <a className="secondary-button hero-history-button" href="/pioneer-outcomes">
              Explore the Pioneer map
            </a>
          </div>
          <a className="hero-first-claim" href={homepage.sectionVisibility.programs ? "#national-first" : "/legacy-dossier"}>
            <svg className="founding-medal" aria-hidden="true" viewBox="0 0 60 60" width="54" height="54" fill="none">
              <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth=".8" />
              <circle cx="30" cy="30" r="25.5" stroke="currentColor" strokeWidth="2" strokeDasharray="1 2"/>
              <path d="m30 13 3.9 10.8 11.6.5-9.1 7.2 3 11.2-9.4-6.4-9.4 6.4 3-11.2-9.1-7.2 11.6-.5Z" fill="currentColor"/>
              <path d="M30 13v16l3.9-5.2M30 29 14.5 24.3l9.1 7.2M30 29l-9.4 13.7L30 36.3M30 29l9.4 13.7-3-11.2M30 29l15.5-4.7-11.6-.5" fill="#e3c98c"/>
            </svg>
            <span className="hero-first-claim__copy">
              <small>A United States First</small>
              <strong>
                The <span className="gold-first">first</span> youth AI literacy program in United States history
              </strong>
            </span>
          </a>
        </div>
        <div className="capital-engraving" aria-hidden="true" />
      </section>

      <BrandFilm showArsenal={homepage.sectionVisibility.arsenal_story} buildHref={arsenalBuildHref} />
      <div hidden={!homepage.sectionVisibility.business_solutions}><ValueBento buildHref={arsenalBuildHref}/></div>

      <PresidentialRecognition />

      <div className="controlled-home-stack">
        <div
          className="controlled-home-section"
          data-home-section="programs"
          hidden={!homepage.sectionVisibility.programs}
          style={{ order: sectionPosition("programs") }}
        >
          <NationalFirstMonument />
        </div>

        <div
          className="controlled-home-section"
          data-home-section="arsenal_story"
          hidden={!homepage.sectionVisibility.arsenal_story}
          style={{ order: sectionPosition("arsenal_story") }}
        >
          <ArsenalProductStage
            media={featuredMedia}
            buildHref={arsenalBuildHref}
            campaign={siteControl.campaignAttributionTag}
          />
          <CurrencyRail
            chapter="I"
            title="The ZEN capability portfolio"
            code="SOLUTIONS / PROGRAMS / HUMAN ADVANCEMENT"
          />
          <CompanyPortfolio />
        </div>

        <div
          className="controlled-home-section"
          data-home-section="proof"
          hidden={!homepage.sectionVisibility.proof}
          style={{ order: sectionPosition("proof") }}
        >
          {(featuredMedia || selectedClaims.length > 0) ? (
            <section className="home-featured-evidence" aria-labelledby="featured-evidence-title">
              <div className="home-featured-evidence__copy" data-reveal data-motion-scope>
                <span className="eyebrow">Approved public record</span>
                <h2 id="featured-evidence-title">Selected examples from our work.</h2>
                <p>Selected projects and original records show how ZEN connects practical learning with working systems.</p>
                {selectedClaims.map((claim) => (
                  <article className="home-featured-evidence__claim" key={claim.claimKey}>
                    <span>{claim.status || "Verified"}</span>
                    <strong>{claim.wording}</strong>
                    <a href={claim.source} target="_blank" rel="noopener noreferrer">
                      Inspect source <i aria-hidden="true">↗</i>
                    </a>
                  </article>
                ))}
              </div>
              {featuredMedia ? (
                <figure className="home-featured-evidence__media" data-reveal data-motion-scope>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featuredMedia.publicUrl} alt={featuredMedia.altText} loading="lazy" />
                  <figcaption>{featuredMedia.title || featuredMedia.altText}</figcaption>
                </figure>
              ) : null}
            </section>
          ) : null}

        </div>

        <div
          className="controlled-home-section"
          data-home-section="business_solutions"
          hidden={!homepage.sectionVisibility.business_solutions}
          style={{ order: sectionPosition("business_solutions") }}
        >
          <TheGap />
          <GatewayExpansion />
        </div>

        <div
          className="controlled-home-section"
          data-home-section="proof_archive"
          hidden={!homepage.sectionVisibility.proof}
          style={{ order: sectionPosition("proof") + 0.01 }}
        >
          <HeritageArchive />
        </div>

        <div
          className="controlled-home-section"
          data-home-section="capability_loop"
          hidden={!homepage.sectionVisibility.capability_loop}
          style={{ order: sectionPosition("capability_loop") }}
        >
          <CurrencyRail
        chapter="II"
        title="Choose your path"
        code="ROUTE / 001—004"
      />

      <section id="routes" className="routes-section">
        <div className="route-note-frame" aria-hidden="true">
          <Image src="/zen-brand-logo-stencil.png" alt="" width={32} height={32} />
          <span>AI</span>
          <span>04</span>
          <span>MMXXVI</span>
        </div>
        <div className="section-intro" data-reveal data-motion-scope>
          <span className="eyebrow">Work with ZEN</span>
          <h2>Choose where you want to begin.</h2>
          <p>
            Start with a project, a skill you want to learn, or a program you want to bring to your organization.
          </p>
        </div>
        <div className="route-grid">
          {ROUTES.map((route) => (
            <a
              className={`route-card route-card--${route.tone}`}
              href={route.href}
              key={route.index}
              {...externalLinkProps(route.href)}
              data-reveal data-motion-scope
              data-zen-destination-key={route.destinationKey}
              data-zen-cta={`gateway-route-${route.index}`}
              data-zen-campaign={siteControl.campaignSlug ?? undefined}
            >
              <div className="route-card-head">
                <RouteMark index={route.index} />
                <span className="route-signal">{
                  route.index === "01" && homepage.featuredCapability !== "Business Spaces" ? homepage.featuredCapability :
                  route.index === "02" && homepage.featuredBusinessSolution !== "One Fabric. Every System. One Truth." ? homepage.featuredBusinessSolution :
                  route.index === "03" && homepage.featuredProgram !== "AI Pioneer Program" ? homepage.featuredProgram : route.signal
                }</span>
              </div>
              <CapabilityArt kind={route.index === "01" ? "build" : route.index === "02" ? "transform" : route.index === "03" ? "learn" : "partner"} id={`route-${route.index}`} />
              <div className="route-card-copy">
                <span className="route-verb">{route.verb}</span>
                <h3>{route.title}</h3>
                <p>{route.detail}</p>
              </div>
              <span className="route-enter">
                {route.index === "01" ? "Build with Arsenal" : route.index === "02" ? "Explore business solutions" : route.index === "03" ? "Explore programs" : "Explore partnerships"} <span aria-hidden="true">↗</span>
              </span>
            </a>
          ))}
        </div>
        <div id="ledger" className="route-sequence" data-reveal data-motion-scope>
          {[
            ["01", "Learn", "Understand the medium"],
            ["02", "Build", "Shape a working system"],
            ["03", "Deploy", "Put capability in motion"],
            ["04", "Prove", "Carry the evidence forward"],
          ].map(([number, label, detail]) => (
            <div key={number}>
              <span>{number}</span>
              <strong>{label}</strong>
              <small>{detail}</small>
            </div>
          ))}
        </div>
      </section>


        </div>

        <div
          className="controlled-home-section"
          data-home-section="final_router"
          hidden={!homepage.sectionVisibility.final_router}
          style={{ order: sectionPosition("final_router") }}
        >
          <SovereignContribution />
          <CurrencyRail
        chapter="IV"
        title="The next chapter"
        code="MAKE / WHAT / MATTERS"
      />

      <section className="issuance-section">
        <div className="issuance-linefield" data-motion-scope aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} />
          ))}
        </div>
        <div className="issuance-copy" data-reveal data-motion-scope>
          <span className="eyebrow">The next chapter can be yours</span>
          <h2>
            What will you
            <span>make real?</span>
          </h2>
          <p>
            Bring ZEN an organizational challenge, enter Arsenal to build,
            choose a literacy program, or begin a partnership designed around
            the future you want to make possible.
          </p>
          <div className="issuance-actions">
            <a
              className="primary-button"
              href={finalHref}
              data-zen-destination-key={homepage.finalDestination}
              data-zen-cta="final-router-featured"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}
            >
              {ZEN_DESTINATIONS[homepage.finalDestination].label} <span aria-hidden="true">&rarr;</span>
            </a>
            <a
              className="secondary-button"
              href={LINKS.businessSolutions}
              data-zen-destination-key="BUSINESS_TRANSFORM"
              data-zen-cta="final-router-business"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}
            >
              Business Solutions
            </a>
            <a className="secondary-button" href={LINKS.programs}
              data-zen-destination-key="PROGRAMS" data-zen-cta="final-router-program"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}>
              Explore Programs
            </a>
            <a className="secondary-button" href={LINKS.partner}
              data-zen-destination-key="PARTNER" data-zen-cta="final-router-partner"
              data-zen-campaign={siteControl.campaignSlug ?? undefined}>
              Partner with ZEN
            </a>
          </div>
        </div>
        <div className="issuance-seal" data-reveal data-motion-scope>
          <div className="issuance-seal__orbit" aria-hidden="true" />
          <div className="issuance-seal__orbit" aria-hidden="true" />
          <div className="issuance-seal__orbit" aria-hidden="true" />
          <div className="issuance-seal__core" role="img" aria-label="ZEN AI Co.">
            <ZenMark id="issuance-mark" />
          </div>
          <span className="issuance-seal__type">BUILD · VERIFY · ADVANCE</span>
        </div>
        <div className="issuance-serial" aria-hidden="true">
          <span>Z 2026 00000001</span>
          <span>Intelligence into capability</span>
          <span>ZEN AI CO.</span>
        </div>
          </section>
        </div>
      </div>

      <section id="about-zen" className="answer-layer" aria-labelledby="answer-layer-title">
        <div className="answer-layer__intro" data-reveal data-motion-scope>
          <span className="eyebrow">ZEN AI Co. / direct answers</span>
          <h2 id="answer-layer-title">ZEN AI Co., in plain language.</h2>
          <p>
            What ZEN builds, how our programs work, and where to find the public record.
          </p>
          <div className="answer-layer__links">
            <a href={LINKS.businessSolutions}>Business Solutions</a>
            <Link prefetch={false} href="/programs">Explore programs →</Link>
            <Link prefetch={false} href="/work">Inspect public work →</Link>
            <Link prefetch={false} href="/legacy-dossier">Verify the founding record →</Link>
          </div>
        </div>
        <div className="answer-layer__grid">
          {ZEN_HOMEPAGE_FAQS.map((item, index) => (
            <details className="answer-item" key={item.question} name="zen-answers" open={index === 0}>
              <summary><span className="answer-number">{String(index + 1).padStart(2, "0")}</span><h3>{item.question}</h3><span className="disclosure-plus" aria-hidden="true" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <ExploreZEN/>
      <footer className="footer" data-motion-scope>
        <div className="footer-plate">
          <div className="footer-brand">
            <Brand />
            <p className="footer-statement">
              Build the systems. Prepare the people. <em>Advance human capability.</em>
            </p>
            <div className="footer-cta">
              <a className="footer-cta__primary" href={LINKS.start}>
                Start with ZEN <span aria-hidden="true">→</span>
              </a>
              <a className="footer-cta__ghost" href={LINKS.arsenal} target="_blank" rel="noopener noreferrer">
                Enter Arsenal <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="footer-record">
              <span>National first</span>
              The first youth AI literacy program in United States history, delivered with the
              Boys &amp; Girls Clubs of Greater Washington.
            </p>
          </div>
          <nav className="footer-actions" aria-label="Footer">
            <div className="footer-column">
              <span>Connect</span>
              <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <i aria-hidden="true">↗</i>
              </a>
              <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer">
                YouTube <i aria-hidden="true">↗</i>
              </a>
              <a href={LINKS.x} target="_blank" rel="noopener noreferrer">
                X <i aria-hidden="true">↗</i>
              </a>
              <a href={LINKS.contact}>Contact <i aria-hidden="true">→</i></a>
            </div>
            <div className="footer-column">
              <span>Explore</span>
              <a href={LINKS.businessSolutions}>Business Solutions</a>
              <Link prefetch={false} href="/pioneer-outcomes">AI Pioneer outcomes</Link>
              <a href={LINKS.legacyDossier}>Legacy dossier</a>
              <a href={LINKS.gallery}>Gallery</a>
              <a href={LINKS.weekly}>ZEN Weekly</a>
              <a href="#contribute">Contribute</a>
              {managedFooterItems.map((item) => (
                <a href={managedZenHref(item.slug)} key={item.id}>
                  {item.navLabel}
                </a>
              ))}
            </div>
            <div className="footer-column">
              <span>Standards</span>
              <Link prefetch={false} href="/privacy-policy">Privacy</Link>
              <Link prefetch={false} href="/terms-and-conditions">Terms</Link>
              <Link prefetch={false} href="/accessibility-statement">Accessibility</Link>
            </div>
          </nav>
          <div className="footer-seal" aria-hidden="true">
            <ZenSeal id="footer-seal" />
          </div>
          <div className="footer-origin">
            <span>Origin</span>
            <strong>Washington, D.C. / Everywhere intelligence is built</strong>
          </div>
          <div className="footer-microtype" aria-hidden="true">
            ZEN AI CO. · SOVEREIGN CAPABILITY INFRASTRUCTURE · LEARN · BUILD ·
            DEPLOY · PROVE · ZEN AI CO. · SOVEREIGN CAPABILITY INFRASTRUCTURE
          </div>
          <span className="footer-serial">
            © MMXXVI ZEN AI CO. · SERIES 03 · ALL CAPABILITY RESERVED
          </span>
        </div>
      </footer>

      <div className="mobile-dock">
        <a href={LINKS.businessSolutions} data-zen-destination-key="BUSINESS_TRANSFORM" data-zen-cta="mobile-business">Business Solutions</a>
        <a href={LINKS.start}>Start with ZEN</a>
      </div>
    </main>
    </HomeNavigation>
  );
}
