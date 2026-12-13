import { observeVisibility } from "./browser-lifecycle";

// Two hours of changing snowfall, with a break between fronts, then four dry hours.
// The first visit starts a cycle. Reloads in this tab keep the same weather.
const MINUTE = 60_000;
export const SNOW_CYCLE = 360 * MINUTE;
const START_KEY = "zen.solutions.snow.start";

export function snowPhase(now: number, start: number) {
  const elapsed = Math.max(0, now - start) % SNOW_CYCLE;
  const next = [48, 63, 120, 210, 360].find(min => min * MINUTE > elapsed) ?? 360;
  return { elapsed, falling: next === 48 || next === 120, settled: next !== 360, untilChange: next * MINUTE - elapsed };
}

function startTime(now: number) {
  try {
    const previous = Number(sessionStorage.getItem(START_KEY));
    if (previous > 0 && previous <= now) return previous;
    sessionStorage.setItem(START_KEY, String(now));
  } catch { /* Storage is optional. The current page can keep its own clock. */ }
  return now;
}

// Lossless 2x tiles of the original snow and crest. Let the browser decode
// and cache them instead of painting and encoding five canvases during scroll.
const planes = [
  { width: 941, height: 432, speed: 13, wind: 19 },
  { width: 773, height: 518, speed: 19, wind: -27 },
  { width: 1079, height: 486, speed: 24, wind: 32 },
  { width: 877, height: 552, speed: 30, wind: -20 },
];

export function mountSolutionsSnow(field: HTMLElement) {
  const bank = field.lastElementChild as HTMLElement;
  let start: number | undefined;
  let timer: number | undefined;
  let visible = false;
  let decorated = false;

  function sync() {
    window.clearTimeout(timer);
    const resuming = field.hidden;
    field.hidden = !visible || document.hidden;
    if (field.hidden) return;
    const now = Date.now();
    start ??= startTime(now);
    const phase = snowPhase(now, start);
    if (phase.settled && !decorated) {
      bank.style.backgroundImage = "url(/media/solutions-snow/bank.webp)";
      planes.forEach((plane, i) => {
        const layer = document.createElement("i");
        layer.style.backgroundImage = `url(/media/solutions-snow/drift-${i + 1}.webp)`;
        // Independent phase offsets keep the flurry different on every visit.
        layer.style.backgroundPosition = `${Math.floor(Math.random() * plane.width)}px ${Math.floor(Math.random() * plane.height)}px`;
        layer.style.backgroundSize = `${plane.width}px ${plane.height}px`;
        layer.style.setProperty("--drop", `${plane.height}px`);
        layer.style.setProperty("--wind", `${plane.wind}px`);
        layer.style.setProperty("--period", `${plane.height / plane.speed}s`);
        layer.style.zIndex = i < 2 ? "-1" : "1";
        field.insertBefore(layer, bank);
      });
      decorated = true;
    }
    if (resuming || bank.hidden) bank.style.setProperty("--age", `-${phase.elapsed}ms`);
    field.style.setProperty("--age", `-${phase.elapsed}ms`);
    field.dataset.falling = String(phase.falling);
    bank.hidden = !phase.settled;
    timer = window.setTimeout(sync, phase.untilChange);
  }

  const stop = observeVisibility(field.parentElement ?? field, inView => { visible = inView; sync(); });
  document.addEventListener("visibilitychange", sync);
  return () => {
    stop();
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", sync);
    field.hidden = true;
    bank.hidden = true;
    field.querySelectorAll("i").forEach(layer => layer.remove());
    bank.style.removeProperty("background-image");
  };
}
