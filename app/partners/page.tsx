import ExploreZEN from "../components/zen/ExploreZEN";
import EcosystemContext from "../components/zen/EcosystemContext";
import type { Metadata } from "next";

import PartnerCommand from "./partner-command";
import "./partner-command.css";

export const metadata: Metadata = {
  title: { absolute: "Partner Command | ZEN AI Co." },
  description:
    "Explore ZEN AI Co. commercial opportunities, services, partner reward eligibility, and illustrative commission scenarios.",
  alternates: {
    canonical: "https://www.zenai.world/partners",
  },
  openGraph: {
    type: "website",
    url: "https://www.zenai.world/partners",
    title: "Partner Command | ZEN AI Co.",
    description:
      "See ZEN AI Co. commercial offer lanes, partner reward eligibility, and illustrative commission scenarios.",
    images: [{ url: "https://www.zenai.world/og.png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Partner Command | ZEN AI Co.",
    description:
      "See ZEN AI Co. commercial offer lanes, partner reward eligibility, and illustrative commission scenarios.",
    images: ["https://www.zenai.world/og.png"],
  },
};

export default function PartnersPage() {
  return <><PartnerCommand /><EcosystemContext chapter="partners"/><ExploreZEN/></>;
}
