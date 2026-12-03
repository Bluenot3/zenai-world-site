// ZEN-FOIL Specimen Book scenes, mounted with native pixel density.
// The uploaded posters stay in the DOM; no shader resamples their lettering.
import { mount } from "./zen-foil-1.0.0-precision.js";

const PARAMETERS = {
  network: {
    headline: "ARSENAL", subline: "YOUR AGENTS. COORDINATED.",
    nodes: "RESEARCH,OPERATIONS,CONTENT,CODE,KNOWLEDGE,DELIVERY",
    status: "ONE CONNECTED ENVIRONMENT", mark: "zen", speed: "0.85",
    micro: "ZEN AI CO / ARSENAL.WORLD / INTELLIGENCE INTO CAPABILITY / ",
  },
  globe: {
    headline: "INTELLIGENCE", subline: "WITHOUT BOUNDARIES", mark: "zen",
    origin: "-75.17,39.95", label: "PHILADELPHIA", spin: "0.8",
    stat: "CONCEPTUAL NETWORK", hubs: "6",
    micro: "ZEN AI CO / CONNECTED INTELLIGENCE / ARSENAL.WORLD / ",
  },
  vault: {
    mark: "zen", spin: "9", tilt: "-18", scrollspin: "false",
    images: "/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp,/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp,/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp",
    frame: "ARSENAL / YOUR KNOWLEDGE / YOUR WORK / YOUR WORLD / ",
    ring: "ZEN AI CO / CRYSTAL ARCHIVE / ",
  },
  seal: {
    mark: "zen", headline: "ZEN AI CO", subline: "INTELLIGENCE INTO CAPABILITY",
    eyebrow: "THE ARSENAL COLLECTION", serial: "ARSENAL", counter: "false",
    caption: "ZENAI.WORLD", speed: "0.8",
    micro: "ZEN AI CO / ARSENAL / INTELLIGENCE INTO CAPABILITY / ",
  },
  banner: {
    mark: "zen", headline: "INTELLIGENCE INTO ACTION", subline: "ZEN AI CO / ARSENAL",
    strands: "12", speed: "0.7",
    micro: "ZEN AI CO / ONE CONNECTED WORKING ENVIRONMENT / ARSENAL.WORLD / ",
  },
};

export function mountScene(host, surface, { scene, onLive, onFail }) {
  const failure = () => onFail();
  surface.addEventListener("foil-error", failure);
  const controller = mount(surface, {
    scene, target: host, accent: "#e7c783", params: PARAMETERS[scene],
    maxDpr: 3, glMaxDpr: 3, pixelPerfect: true, onLive, onFail,
  });
  return {
    setActive: active => controller.setActive(active),
    destroy() {
      surface.removeEventListener("foil-error", failure);
      controller.destroy();
    },
  };
}

if (typeof window !== "undefined") window.ZenArsenalMotion = { mountScene };
