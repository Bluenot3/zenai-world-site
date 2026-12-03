// The exact ZEN foil engine used by the user-supplied Claude specimen book.
// Vendored locally: no external scripts, account session, or CDN dependency.
import { getScene, mount } from "./zen-foil-1.0.0.js";

const stage = getScene("stage");
export const editionScene = {
  ...stage,
  id: "arsenal-royal-edition",
  title: "Arsenal royal edition",
  aspect: 9 / 16,
  accent: "#e7c783",
  // Preserve the whole portrait. The specimen's built-in zoom, dark caption
  // bands, and microprint would obscure the uploaded poster's own keylines.
  code: stage.code
    .replace("let uv: vec2f = (uv0 - 0.5) * 0.965 + 0.5 - par;", "let uv: vec2f = uv0;")
    .replace("vec3f(0.55, 0.72, 1.0)", "vec3f(1.0, 0.82, 0.48)")
    .replace("col = mix(col, col * 0.35, band);", "// Preserve the poster's top and bottom borders.")
    .replace("col += mix(silver(), holo(p.x * 0.8 + t * 0.03), 0.4) * (keyline * 0.35 + (topRun + botRun) * 0.55);", "// The supplied design already carries its own engraving and inscriptions.")
    .replace("col *= 1.0 - dot(v, v) * 0.55;", "col *= 1.0 - dot(v, v) * 0.025;"),
};

export function mountEdition(plate, surface, { src, onLive, onFail }) {
  let announced = false;
  const scene = {
    ...editionScene,
    behavior(context) {
      const behavior = stage.behavior(context);
      return {
        ...behavior,
        frame(uniforms, ...args) {
          behavior.frame?.(uniforms, ...args);
          // The stage reserves data row 9 for texture readiness. Reveal the
          // canvas only after its actual poster texture has arrived.
          if (!announced && uniforms[65] + uniforms[66] > 0) {
            announced = true;
            onLive();
          }
        },
      };
    },
  };
  const failure = () => onFail();
  surface.addEventListener("foil-error", failure);
  const controller = mount(surface, { scene, target: plate, params: { src, top: "", bottom: "" }, maxDpr: 2, glMaxDpr: 2, onFail });
  return {
    ...controller,
    destroy() { surface.removeEventListener("foil-error", failure); controller.destroy(); },
  };
}

export function mountNetwork(plate, surface, onLive) {
  return mount(surface, {
    scene: "network", target: plate, accent: "#e7c783", maxDpr: 2, glMaxDpr: 2, onLive,
    params: { headline: "ARSENAL", subline: "YOUR AGENTS. COORDINATED.", nodes: "RESEARCH,OPERATIONS,CONTENT,CODE,KNOWLEDGE,DELIVERY", status: "ONE CONNECTED ENVIRONMENT", mark: "zen" },
  });
}

if (typeof window !== "undefined") window.ZenArsenalFoil = { mountEdition, mountNetwork };
