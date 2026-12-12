// The pinned ZEN Foil renderer is unchanged. Scene and sizing adaptations live here.
import { getFoilEngine, getScene, mount } from "../vendor/zen-foil/zen-foil.js";

function substitute(code, before, after) {
  if (!code.includes(before)) throw new Error(`ZEN scene baseline changed: ${before}`);
  return code.replace(before, after);
}

const globe = getScene("globe");
let globeCode = substitute(globe.code,
  "let lon0: f32 = view.x + 0.42 * sin(t * 0.06 * numParam(3));",
  "let lon0: f32 = view.x + t * 0.065 * numParam(3);");
globeCode = substitute(globeCode,
  "land * (0.12 + lines * (0.35 + 0.55 * lam))",
  "land * (0.14 + lines * (0.43 + 0.63 * lam))");
globeCode = substitute(globeCode, "coast * 0.55", "coast * 0.72");
globeCode = substitute(globeCode, "GR * 26.0", "GR * 38.0");
globeCode = substitute(globeCode, "rimIn * 0.45 + atmo * 0.55", "rimIn * 0.43 + atmo * 0.32");
export const globeEdition = { ...globe, id: "arsenal-world-edition", code: globeCode };

export const PARAMETERS = {
  globe: {
    headline: "INTELLIGENCE", subline: "WITHOUT BOUNDARIES", mark: "zen", layout: "center",
    origin: "-77.04,38.91", label: "WASHINGTON, D.C.", spin: "0.8", stat: "", hubs: "5",
    micro: "ZEN AI CO / CONNECTED INTELLIGENCE / ARSENAL.WORLD / ",
  },
  vault: {
    mark: "zen", spin: "7", tilt: "-18", scrollspin: "false",
    images: "/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp,/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp,/brand-artwork/zen-mark-1024.webp,/brand-artwork/zen-treasury-seal-v2-1024.webp",
    frame: "ARSENAL / YOUR KNOWLEDGE / YOUR WORK / YOUR WORLD / ",
    ring: "ZEN AI CO / CRYSTAL ARCHIVE / ",
  },
  certificate: {
    mark: "zen", speed: "0.7", headline: "INTELLIGENCE INTO CAPABILITY",
    recipient: "ZEN AI CO.", program: "AI LITERACY / AGENTS / AUTOMATION",
    date: "THE PIONEER MISSION", serial: "ZENAI.WORLD", issuer: "ZEN AI CO",
    micro: "ZEN AI CO / THE ARSENAL COLLECTION / AI LITERACY / ",
    presented: "THE ARSENAL COLLECTION",
  },
  network: {
    headline: "ARSENAL", subline: "YOUR AGENTS. COORDINATED.",
    nodes: "RESEARCH,OPERATIONS,CONTENT,CODE,KNOWLEDGE,DELIVERY",
    status: "ONE CONNECTED ENVIRONMENT", mark: "zen", speed: "0.85",
    micro: "ZEN AI CO / ARSENAL.WORLD / INTELLIGENCE INTO CAPABILITY / ",
  },
  usmap: {
    mark: "zen", origin: "-77.04,38.91", label: "WASHINGTON, D.C.", counter: "false", cycle: "10",
    headline: "INTELLIGENCE IN MOTION", serial: "ZEN / CONNECTED",
    caption: "CONCEPTUAL REACH", micro: "ZEN AI CO / ONE CONNECTED ENVIRONMENT / ",
  },
  seal: {
    mark: "zen", layout: "center", headline: "ZEN AI CO", subline: "INTELLIGENCE INTO CAPABILITY",
    eyebrow: "THE ARSENAL COLLECTION", serial: "ARSENAL", counter: "false",
    caption: "ZENAI.WORLD", speed: "0.7",
    micro: "ZEN AI CO / ARSENAL / INTELLIGENCE INTO CAPABILITY / ",
  },
};

const configured = new WeakSet();
// A bounded view-size adapter retains sharp artwork without changing the
// source renderer, scheduling, shader primitives, or shared device/clock.
export function preserveNativeDensity(engine) {
  if (configured.has(engine)) return;
  configured.add(engine);
  const ordinarySize = engine.sizeView.bind(engine);
  engine.sizeView = view => {
    if (view.host.dataset.zenNativeDensity !== "true") return ordinarySize(view);
    const compact = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
    const density = Math.min(window.devicePixelRatio || 1, compact ? 1.75 : 2.5);
    const pixels = Math.max(1, view.cssW * view.cssH * density * density);
    const ratio = density * Math.min(1, Math.sqrt((compact ? 900_000 : 2_600_000) / pixels));
    const width = Math.max(1, Math.round(view.cssW * ratio));
    const height = Math.max(1, Math.round(view.cssH * ratio));
    if (width !== view.pxW || height !== view.pxH) {
      view.pxW = width; view.pxH = height;
      view.canvas.width = width; view.canvas.height = height; view.dirty = true;
    }
  };
}

export function mountScene(host, surface, { scene, onLive, onFail }) {
  surface.dataset.zenNativeDensity = "true";
  const engine = getFoilEngine();
  engine.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  preserveNativeDensity(engine);
  const failure = () => onFail();
  surface.addEventListener("foil-error", failure);
  const controller = mount(surface, {
    scene: scene === "globe" ? globeEdition : scene,
    target: host, seed: 11, accent: scene === "globe" ? "#b9e6ec" : "#e7c783",
    params: PARAMETERS[scene], maxDpr: 3, glMaxDpr: 3, onLive, onFail,
  });
  return {
    setActive: active => controller.setActive(active),
    destroy() { surface.removeEventListener("foil-error", failure); controller.destroy(); },
  };
}

if (typeof window !== "undefined") window.ZenArsenalMotion = { mountScene };
