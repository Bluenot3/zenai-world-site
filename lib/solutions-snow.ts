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

// Small, seamless, transparent textures. Draw once on first view, then the browser
// moves each depth plane independently. No JS animation loop or full-page canvas.
const planes = [
  { width: 941, height: 432, count: 63, radius: .78, speed: 13, wind: 19 },
  { width: 773, height: 518, count: 37, radius: 1.03, speed: 19, wind: -27 },
  { width: 1079, height: 486, count: 32, radius: 1.32, speed: 24, wind: 32 },
  { width: 877, height: 552, count: 14, radius: 1.7, speed: 30, wind: -20 },
];

function paintTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(2, 2);
  draw(ctx);
  const image = canvas.toDataURL();
  canvas.width = canvas.height = 0;
  return `url("${image}")`;
}

function flakes(plane: typeof planes[number]) {
  const { width, height, count, radius } = plane;
  return paintTexture(width, height, ctx => {
    const dot = (x: number, y: number, r: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    };
    ctx.fillStyle = "#f4ffff";
    for (let i = 0; i < count; i++) {
      const x = 6 + Math.random() * (width - 12), y = 7 + Math.random() * (height - 12);
      const r = radius * (.66 + Math.random() * .54);
      const alpha = .35 + .55 * Math.random();
      dot(x, y, r * 2.1, alpha * .09);
      dot(x, y, r, alpha);
      // Tiny scattered flecks behind occasional crystals, never a drawn streak.
      if (i % 3 === 0) {
        const side = Math.random() > .5 ? 1 : -1;
        dot(x + side * 1.1, y - 2, r * .6, alpha * .55);
        dot(x + side * 2.6, y - 3.6, r * .4, alpha * .33);
      }
    }
  });
}

function snowbank() {
  return paintTexture(1440, 42, ctx => {
    // Integer harmonics meet at the tile edges. Fine grain breaks up the crest.
    for (let x = 0; x < 1440; x += .5) {
      const a = x * Math.PI / 720;
      const depth = 21 + 5 * Math.sin(3*a) + 4 * Math.cos(5*a) + 2 * Math.cos(13*a) + Math.sin(27*a);
      const y = 42 - depth - Math.random() * 1.4;
      ctx.fillStyle = "#d7eff6";
      ctx.globalAlpha = .8;
      ctx.fillRect(x, y, .5, depth + 2);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = .9;
      ctx.fillRect(x, y, .5, 2 + Math.random() * 2);
      for (let i = 0; i < 7; i++) {
        ctx.globalAlpha = Math.random() * .85;
        ctx.fillRect(x, y + Math.random() * depth - Math.random() ** 4 * 9, .75, .8);
      }
    }
  });
}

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
      bank.style.backgroundImage = snowbank();
      planes.forEach((plane, i) => {
        const layer = document.createElement("i");
        layer.style.backgroundImage = flakes(plane);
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
