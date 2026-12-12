/* ZEN Living Collection — universal Canvas 2D engine (v5).
 *
 * Every scene draws with the 2D canvas API that ships in every current
 * browser, so phones, tablets, Safari, Firefox and machines without WebGPU
 * or WebGL see the same living artwork. One shared animation frame drives
 * all mounted views; a view that is paused, hidden or scrolled away does not
 * draw, and a destroyed view releases its backing store immediately.
 */

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const FONT = {
  display: '"Cormorant Garamond", Georgia, serif',
  mono: '"Space Mono", ui-monospace, Menlo, monospace',
  sans: '"Manrope", system-ui, -apple-system, sans-serif',
};
const ASSET = {
  land: "/foil/zen-land-mask.png",
  seal: "/media/zen-treasury-seal-v2-1024.webp",
};
const GOLD = "#ecd29a";
const INK = "#030a12";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const fract = v => v - Math.floor(v);
const mix = (a, b, t) => a + (b - a) * t;
function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ───────────────────────── Shared assets ───────────────────────── */

const images = new Map();
function image(src) {
  let entry = images.get(src);
  if (!entry) {
    const img = new Image();
    img.decoding = "async";
    entry = { img, ready: false };
    entry.promise = new Promise(resolve => {
      img.onload = () => { entry.ready = true; resolve(entry); };
      img.onerror = () => resolve(entry);
    });
    img.src = src;
    images.set(src, entry);
  }
  return entry;
}
const drawable = entry => entry && entry.ready && entry.img.naturalWidth > 0;

let land = null;
let landPromise = null;
function loadLand() {
  if (land) return Promise.resolve(land);
  landPromise ??= image(ASSET.land).promise.then(({ img, ready }) => {
    if (!ready) return null;
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const data = new Uint8Array(c.width * c.height);
    for (let i = 0; i < data.length; i++) data[i] = px[i * 4] > 127 ? 1 : 0;
    land = { w: c.width, h: c.height, data };
    c.width = c.height = 0;
    return land;
  }).catch(() => null);
  return landPromise;
}
function isLand(lon, lat) {
  if (!land) return false;
  let x = fract((lon + 180) / 360);
  const y = clamp((90 - lat) / 180, 0, 0.99999);
  return land.data[((y * land.h) | 0) * land.w + ((x * land.w) | 0)] === 1;
}
function fontsReady() {
  const fonts = typeof document !== "undefined" ? document.fonts : undefined;
  if (!fonts || typeof fonts.load !== "function") return Promise.resolve();
  return Promise.all([
    fonts.load(`500 20px ${FONT.display}`), fonts.load(`italic 500 20px ${FONT.display}`),
    fonts.load(`400 10px ${FONT.mono}`), fonts.load(`600 12px ${FONT.sans}`),
  ]).catch(() => undefined);
}

function layer(width, height) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width)); c.height = Math.max(1, Math.round(height));
  return c;
}

/* ───────────────────────── Drawing helpers ───────────────────────── */

function tracked(ctx, text, x, y, tracking, align = "left") {
  const widths = [];
  let width = 0;
  for (const ch of text) { const w = ctx.measureText(ch).width; widths.push(w); width += w + tracking; }
  width -= tracking;
  let cx = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  let i = 0;
  const previous = ctx.textAlign;
  ctx.textAlign = "left";
  for (const ch of text) { ctx.fillText(ch, cx, y); cx += widths[i++] + tracking; }
  ctx.textAlign = previous;
  return width;
}

function goldFill(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#fff6dc"); g.addColorStop(0.35, "#ecd096"); g.addColorStop(0.62, "#fbf0cf"); g.addColorStop(1, "#c79f5c");
  return g;
}
function holoStroke(ctx, x0, y0, x1, y1, alpha = 1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(127,231,214,${alpha})`);
  g.addColorStop(0.35, `rgba(191,233,255,${alpha})`);
  g.addColorStop(0.68, `rgba(185,168,255,${alpha})`);
  g.addColorStop(1, `rgba(243,215,160,${alpha})`);
  return g;
}

function backdrop(ctx, w, h, hue = "teal") {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.58, h * 0.46, 0, w * 0.58, h * 0.46, Math.max(w, h) * 0.7);
  if (hue === "violet") { glow.addColorStop(0, "rgba(58,52,110,.42)"); glow.addColorStop(0.55, "rgba(16,34,58,.35)"); }
  else if (hue === "gold") { glow.addColorStop(0, "rgba(86,66,30,.38)"); glow.addColorStop(0.55, "rgba(14,36,48,.4)"); }
  else { glow.addColorStop(0, "rgba(24,78,92,.45)"); glow.addColorStop(0.55, "rgba(10,32,52,.38)"); }
  glow.addColorStop(1, "rgba(3,10,18,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

function makeStars(count, seed) {
  const r = rng(seed);
  return Array.from({ length: count }, () => ({ x: r(), y: r(), s: 0.35 + r() * r() * 1.5, p: r() * TAU, v: 0.4 + r() * 1.8, warm: r() < 0.22 }));
}
function drawStars(ctx, w, h, stars, t, alpha = 1) {
  for (const star of stars) {
    const a = alpha * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * star.v + star.p))) * (0.35 + star.s * 0.4);
    ctx.fillStyle = star.warm ? `rgba(244,220,170,${a})` : `rgba(200,235,255,${a})`;
    const size = star.s;
    ctx.fillRect(star.x * w - size / 2, star.y * h - size / 2, size, size);
    if (star.s > 1.35) {
      ctx.fillStyle = star.warm ? `rgba(244,220,170,${a * 0.35})` : `rgba(200,235,255,${a * 0.35})`;
      ctx.fillRect(star.x * w - size * 2.4, star.y * h - 0.25, size * 4.8, 0.5);
      ctx.fillRect(star.x * w - 0.25, star.y * h - size * 2.4, 0.5, size * 4.8);
    }
  }
}

/** Engraved plate border shared by every edition. */
function plateFrame(ctx, w, h, number, title) {
  const inset = Math.max(9, Math.min(w, h) * 0.028);
  ctx.save();
  ctx.strokeStyle = "rgba(231,199,131,.16)";
  ctx.lineWidth = 1;
  ctx.strokeRect(inset + 0.5, inset + 0.5, w - inset * 2 - 1, h - inset * 2 - 1);
  ctx.strokeStyle = "rgba(231,199,131,.07)";
  ctx.strokeRect(inset + 4.5, inset + 4.5, w - inset * 2 - 9, h - inset * 2 - 9);
  ctx.strokeStyle = "rgba(236,210,154,.62)";
  ctx.lineWidth = 1.2;
  const k = Math.min(18, w * 0.03);
  for (const [x, y, dx, dy] of [[inset, inset, 1, 1], [w - inset, inset, -1, 1], [inset, h - inset, 1, -1], [w - inset, h - inset, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + dy * k); ctx.lineTo(x, y); ctx.lineTo(x + dx * k, y); ctx.stroke();
    ctx.fillStyle = "rgba(236,210,154,.8)";
    ctx.fillRect(x + dx * 4 - 1, y + dy * 4 - 1, 2, 2);
  }
  const size = clamp(w * 0.0105, 7, 9.5);
  ctx.font = `400 ${size}px ${FONT.mono}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(236,210,154,.72)";
  tracked(ctx, `No. 0${number}`, w - inset - 12, inset + 16, size * 0.24, "right");
  if (title && w > 420) {
    ctx.fillStyle = "rgba(190,214,212,.5)";
    tracked(ctx, title, inset + 12, inset + 16, size * 0.28);
  }
  ctx.restore();
  return inset;
}

/** A horizontally scrolling microprint band. */
function microprint(view, text, y, t, speed = 14, alpha = 0.42) {
  const { ctx, w, ratio } = view;
  const size = clamp(w * 0.0085, 6.5, 8.5);
  const key = `${text}|${size}|${ratio}`;
  if (view.microKey !== key) {
    const probe = layer(4, 4).getContext("2d");
    probe.font = `400 ${size}px ${FONT.mono}`;
    let width = 0;
    for (const ch of text) width += probe.measureText(ch).width + size * 0.32;
    const strip = layer(width * ratio, size * 2 * ratio);
    const g = strip.getContext("2d");
    g.scale(ratio, ratio);
    g.font = `400 ${size}px ${FONT.mono}`;
    g.textBaseline = "middle";
    g.fillStyle = "#9fd8d0";
    tracked(g, text, 0, size, size * 0.32);
    view.micro = { strip, width, size };
    view.microKey = key;
  }
  const { strip, width, size: s } = view.micro;
  const offset = (t * speed) % width;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let x = -offset; x < w; x += width) ctx.drawImage(strip, x, y - s, width, s * 2);
  ctx.restore();
}

function sparkle(ctx, x, y, size, alpha, warm = false) {
  if (alpha <= 0.01) return;
  const c = warm ? "255,236,190" : "205,242,255";
  const g = ctx.createRadialGradient(x, y, 0, x, y, size * 1.6);
  g.addColorStop(0, `rgba(${c},${alpha})`);
  g.addColorStop(0.25, `rgba(${c},${alpha * 0.35})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - size * 1.6, y - size * 1.6, size * 3.2, size * 3.2);
  ctx.fillStyle = `rgba(${c},${alpha * 0.9})`;
  ctx.beginPath();
  ctx.moveTo(x, y - size * 1.5); ctx.quadraticCurveTo(x, y, x + size * 1.5, y);
  ctx.quadraticCurveTo(x, y, x, y + size * 1.5); ctx.quadraticCurveTo(x, y, x - size * 1.5, y);
  ctx.quadraticCurveTo(x, y, x, y - size * 1.5); ctx.fill();
}

function headline(ctx, x, y, size, lines, accentIndex = 1) {
  ctx.save();
  ctx.textBaseline = "alphabetic";
  lines.forEach((line, i) => {
    const italic = i === accentIndex;
    ctx.font = `${italic ? "italic " : ""}500 ${size}px ${FONT.display}`;
    const width = ctx.measureText(line).width;
    ctx.fillStyle = italic ? holoStroke(ctx, x, 0, x + width, 0, 1) : goldFill(ctx, x, y - size, x + width, y + size * i);
    ctx.fillText(line, x, y + i * size * 1.02);
  });
  ctx.restore();
}

function eyebrow(ctx, x, y, text, size, color = "rgba(236,210,154,.82)") {
  ctx.save();
  ctx.font = `400 ${size}px ${FONT.mono}`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillRect(x, y - 0.5, size * 2.2, 1);
  tracked(ctx, text, x + size * 3, y, size * 0.3);
  ctx.restore();
}

/** Tracked mono label on a dark glass pill so it stays legible over artwork. */
function labelPill(ctx, text, x, y, size, align = "left", tracking = 1.5) {
  ctx.save();
  ctx.font = `400 ${size}px ${FONT.mono}`;
  ctx.textBaseline = "middle";
  let width = 0;
  for (const ch of text) width += ctx.measureText(ch).width + tracking;
  width -= tracking;
  const left = align === "right" ? x - width : align === "center" ? x - width / 2 : x;
  const padX = size * 0.8, padY = size * 0.62;
  ctx.fillStyle = "rgba(3,12,22,.72)";
  ctx.strokeStyle = "rgba(236,210,154,.3)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(left - padX, y - size / 2 - padY, width + padX * 2, size + padY * 2, size);
  else ctx.rect(left - padX, y - size / 2 - padY, width + padX * 2, size + padY * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(244,236,214,.96)";
  tracked(ctx, text, left, y + 0.5, tracking);
  ctx.restore();
}

/* ───────────────────────── ZEN mark ─────────────────────────
 * The official ZEN mark, traced from the brand artwork into a vector outline
 * (98.7% overlap with the source) so it stays razor sharp at every size and
 * can be struck in foil instead of pasted in as an opaque square tile.
 * Coordinates are centred on the mark; one unit equals its full width. */
const ZEN_GLYPH = [-0.4213,-0.4213,-0.4203,-0.139,-0.3153,-0.139,-0.2303,-0.223,-0.2303,-0.2261,-0.3395,-0.2261,-0.3426,-0.2293,-0.3437,-0.3206,-0.3395,-0.3269,-0.0393,-0.3279,-0.0362,-0.3227,-0.4224,0.0656,-0.4224,0.2419,-0.3447,0.1663,-0.3426,0.117,0.096,-0.3248,0.1023,-0.3279,0.2345,-0.3279,0.2377,-0.3227,-0.5,0.4171,-0.5,0.4213,0.4129,0.4203,0.414,0.1443,0.4108,0.1411,0.3069,0.1422,0.2156,0.2324,0.3279,0.2345,0.3311,0.329,0.3269,0.3332,0.0236,0.3311,0.4129,-0.0624,0.4129,-0.2398,0.3311,-0.159,0.3311,-0.1065,-0.1044,0.3321,-0.2429,0.3332,-0.245,0.329,0.5,-0.4203];
let glyphPath = null;
function zenGlyphPath() {
  if (!glyphPath) {
    glyphPath = new Path2D();
    for (let i = 0; i < ZEN_GLYPH.length; i += 2) {
      if (i) glyphPath.lineTo(ZEN_GLYPH[i], ZEN_GLYPH[i + 1]);
      else glyphPath.moveTo(ZEN_GLYPH[i], ZEN_GLYPH[i + 1]);
    }
    glyphPath.closePath();
  }
  return glyphPath;
}

/** Strikes the ZEN mark in gold foil, centred at (x, y), `width` CSS px wide. */
function paintGlyph(g, x, y, width, tone = "gold") {
  const path = zenGlyphPath();
  g.save();
  g.translate(x, y);
  g.scale(width, width);
  g.fillStyle = "rgba(0,0,0,.6)";
  g.translate(0.012, 0.02); g.fill(path); g.translate(-0.012, -0.02);
  const fill = g.createLinearGradient(-0.46, -0.42, 0.46, 0.42);
  if (tone === "ice") {
    fill.addColorStop(0, "#f2fdff"); fill.addColorStop(0.32, "#9fe7dc"); fill.addColorStop(0.58, "#e8f6ff"); fill.addColorStop(0.8, "#a99cf0"); fill.addColorStop(1, "#f6e2b3");
  } else {
    fill.addColorStop(0, "#fff5d8"); fill.addColorStop(0.28, "#e3bd78"); fill.addColorStop(0.52, "#fff1c9"); fill.addColorStop(0.78, "#c2934d"); fill.addColorStop(1, "#f2d9a0");
  }
  g.fillStyle = fill;
  g.fill(path);
  g.lineJoin = "miter";
  g.lineWidth = Math.min(0.02, 0.9 / width);
  g.strokeStyle = "rgba(255,249,230,.7)";
  g.stroke(path);
  g.restore();
}

/** A travelling specular glint clipped to the mark. */
function glyphSheen(ctx, x, y, width, t, speed = 0.12, offset = 0, strength = 0.9) {
  const k = fract(t * speed + offset);
  if (k > 0.42) return;
  const u = mix(-1.05, 1.05, k / 0.42);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, width);
  ctx.clip(zenGlyphPath());
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createLinearGradient(u - 0.22, -0.5, u + 0.22, 0.5);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.5, `rgba(255,250,232,${strength})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(-0.6, -0.6, 1.2, 1.2);
  ctx.restore();
}

/** Watch-dial medallion: deep enamel, sunburst engraving, gold bezel, foil mark. */
function dialLayer(r, ratio, { ticks = true } = {}) {
  const size = r * 2 + 4;
  const c = layer(size * ratio, size * ratio);
  const g = c.getContext("2d");
  g.scale(ratio, ratio);
  g.translate(size / 2, size / 2);
  const enamel = g.createRadialGradient(-r * 0.32, -r * 0.38, r * 0.04, 0, 0, r);
  enamel.addColorStop(0, "#24506a"); enamel.addColorStop(0.5, "#0d2234"); enamel.addColorStop(1, "#040b15");
  g.fillStyle = enamel;
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.save();
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  g.lineWidth = Math.max(0.3, r / 260);
  const rays = r > 40 ? 240 : 96;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU;
    g.strokeStyle = `rgba(160,220,235,${i % 2 ? 0.035 : 0.09})`;
    g.beginPath(); g.moveTo(Math.cos(a) * r * 0.12, Math.sin(a) * r * 0.12); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke();
  }
  g.restore();
  if (ticks && r > 26) {
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const major = i % 5 === 0;
      g.strokeStyle = major ? "rgba(236,210,154,.7)" : "rgba(236,210,154,.28)";
      g.lineWidth = major ? Math.max(0.8, r / 110) : Math.max(0.4, r / 260);
      const r0 = r * (major ? 0.83 : 0.86), r1 = r * 0.9;
      g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
    }
  }
  g.lineWidth = Math.max(1, r * 0.055);
  g.strokeStyle = goldFill(g, -r, -r, r, r);
  g.beginPath(); g.arc(0, 0, r - g.lineWidth / 2, 0, TAU); g.stroke();
  g.lineWidth = Math.max(0.5, r * 0.012);
  g.strokeStyle = "rgba(255,240,205,.45)";
  g.beginPath(); g.arc(0, 0, r * 0.93, 0, TAU); g.stroke();
  paintGlyph(g, 0, r * 0.015, r * (ticks && r > 26 ? 1.02 : 1.16));
  return c;
}

/** Draws a cached dial medallion, with a glint sweeping the mark and the enamel. */
function zenMedallion(view, x, y, r, t, { alpha = 1, ticks = true, sheen = 0.12, offset = 0 } = {}) {
  const { ctx, ratio } = view;
  view.dials ??= new Map();
  const key = `${Math.round(r * 2) / 2}|${ratio}|${ticks}`;
  let dial = view.dials.get(key);
  if (!dial) {
    if (view.dials.size > 8) view.dials.clear();
    dial = dialLayer(Math.round(r * 2) / 2, ratio, { ticks });
    view.dials.set(key, dial);
  }
  const size = Math.round(r * 2) / 2 * 2 + 4;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(dial, x - size / 2, y - size / 2, size, size);
  if (sheen) {
    const width = r * (ticks && r > 26 ? 1.02 : 1.16);
    glyphSheen(ctx, x, y + r * 0.015, width, t, sheen, offset, 0.85);
    const k = fract(t * sheen + offset);
    if (k < 0.5) {
      ctx.beginPath(); ctx.arc(x, y, r * 0.94, 0, TAU); ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      const u = mix(-1.4, 1.4, k / 0.5);
      const g = ctx.createLinearGradient(x + (u - 0.4) * r, y - r, x + (u + 0.4) * r, y + r);
      g.addColorStop(0, "rgba(180,240,255,0)"); g.addColorStop(0.5, "rgba(180,240,255,.13)"); g.addColorStop(1, "rgba(180,240,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  ctx.restore();
}

/* ───────────────────────── Scene 01 · Engraved world ───────────────────────── */

const HUBS = {
  dc: [-77.04, 38.91], london: [-0.13, 51.51], lagos: [3.38, 6.52], saopaulo: [-46.63, -23.55],
  tokyo: [139.69, 35.69], singapore: [103.82, 1.35], dubai: [55.27, 25.2], mumbai: [72.88, 19.08],
  sydney: [151.21, -33.87], mexico: [-99.13, 19.43], toronto: [-79.38, 43.65], nairobi: [36.82, -1.29],
  berlin: [13.4, 52.52], sf: [-122.42, 37.77], seoul: [126.98, 37.57], capetown: [18.42, -33.92],
};
const ROUTES = [
  ["dc", "london"], ["dc", "saopaulo"], ["dc", "lagos"], ["dc", "sf"], ["dc", "mexico"], ["dc", "toronto"],
  ["london", "berlin"], ["london", "dubai"], ["dubai", "mumbai"], ["mumbai", "singapore"], ["singapore", "sydney"],
  ["singapore", "tokyo"], ["tokyo", "seoul"], ["lagos", "nairobi"], ["sf", "tokyo"], ["berlin", "dubai"],
  ["nairobi", "dubai"], ["saopaulo", "lagos"], ["nairobi", "capetown"], ["dc", "berlin"],
];
const unit = ([lon, lat]) => [Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)];

function globeScene(view) {
  const stars = makeStars(170, 7);
  const routes = ROUTES.map(([a, b], i) => {
    const va = unit(HUBS[a]), vb = unit(HUBS[b]);
    const dot = clamp(va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2], -1, 1);
    const omega = Math.acos(dot);
    const lift = 0.05 + 0.2 * omega / Math.PI;
    const samples = [];
    for (let s = 0; s <= 48; s++) {
      const u = s / 48;
      const k0 = Math.sin((1 - u) * omega) / Math.sin(omega), k1 = Math.sin(u * omega) / Math.sin(omega);
      samples.push([va[0] * k0 + vb[0] * k1, va[1] * k0 + vb[1] * k1, va[2] * k0 + vb[2] * k1, 1 + lift * Math.sin(Math.PI * u)]);
    }
    return { samples, to: b, period: 6.5 + (i % 4) * 0.9, offset: i * 0.77 };
  });

  return {
    ready: Promise.all([loadLand(), fontsReady()]),
    still: 7.2,
    draw(t) {
      const { ctx, w, h, compact } = view;
      const wide = w / h > 1.35;
      backdrop(ctx, w, h);
      drawStars(ctx, w, h, stars, t, 0.9);
      const R = wide ? Math.min(h * 0.4, w * 0.27) : Math.min(w * 0.4, h * 0.36);
      const cx = wide ? w * 0.635 : w / 2;
      const cy = wide ? h * 0.5 : h * 0.53;
      const lon0 = -60 + t * 7.5;
      const tilt = 21 * DEG;
      const cT = Math.cos(tilt), sT = Math.sin(tilt);
      const cL = Math.cos(lon0 * DEG), sL = Math.sin(lon0 * DEG);
      const project = (v, lift = 1) => {
        const x = v[0] * cL - v[2] * sL;
        const z0 = v[0] * sL + v[2] * cL;
        const y = v[1] * cT - z0 * sT;
        const z = v[1] * sT + z0 * cT;
        return [cx + x * R * lift, cy - y * R * lift, z, (x * x + y * y) * lift * lift > 1];
      };

      // Orbit ring, rear half.
      const orbit = { rx: R * 1.48, ry: R * 0.32, rot: -0.3 };
      ctx.save();
      ctx.strokeStyle = "rgba(160,220,240,.16)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.ellipse(cx, cy, orbit.rx, orbit.ry, orbit.rot, Math.PI, TAU); ctx.stroke();
      ctx.restore();

      // Atmosphere and body.
      const atmo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.32);
      atmo.addColorStop(0, "rgba(89,195,255,0)");
      atmo.addColorStop(0.18, "rgba(118,214,255,.24)");
      atmo.addColorStop(0.45, "rgba(80,160,255,.07)");
      atmo.addColorStop(1, "rgba(89,195,255,0)");
      ctx.fillStyle = atmo;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.32, 0, TAU); ctx.fill();
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      body.addColorStop(0, "#0f2c42"); body.addColorStop(0.65, "#071726"); body.addColorStop(1, "#040d18");
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();

      // Engraved land and ocean.
      const gap = compact ? 3.1 : Math.max(2.4, R / 92);
      const step = (compact ? 2.1 : 1.6) / R;
      const L = [-0.48, 0.5, 0.72];
      const buckets = [[], [], [], [], []];
      const coast = [];
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      ctx.strokeStyle = "rgba(70,150,210,.075)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let sy = cy - R + gap / 2; sy < cy + R; sy += gap) {
        const y = (cy - sy) / R;
        const half = Math.sqrt(Math.max(0, 1 - y * y));
        ctx.moveTo(cx - half * R, sy); ctx.lineTo(cx + half * R, sy);
        let start = null, startX = 0, sum = 0, count = 0, previous = false;
        for (let x = -half; x <= half + step; x += step) {
          const xx = Math.min(x, half);
          const z = Math.sqrt(Math.max(0, 1 - xx * xx - y * y));
          const yy = y * cT + z * sT;
          const zz = -y * sT + z * cT;
          const lat = Math.asin(clamp(yy, -1, 1)) / DEG;
          const lon = lon0 + Math.atan2(xx, zz) / DEG;
          const here = x <= half && isLand(lon, lat);
          const px = cx + xx * R;
          if (here !== previous) coast.push(px, sy, z);
          if (here) {
            const light = clamp(0.12 + 0.95 * Math.max(0, xx * L[0] + y * L[1] + z * L[2]));
            if (start === null) { start = px; startX = px; sum = 0; count = 0; }
            sum += light; count++;
            if (px - startX > 12) {
              buckets[Math.min(4, Math.floor((sum / count) * 5))].push(start, px, sy);
              start = px; startX = px; sum = 0; count = 0;
            }
          } else if (start !== null) {
            buckets[Math.min(4, Math.floor((sum / Math.max(count, 1)) * 5))].push(start, px, sy);
            start = null;
          }
          previous = here;
        }
      }
      ctx.stroke();
      const ink = holoStroke(ctx, cx - R, cy - R, cx + R, cy + R, 1);
      buckets.forEach((segments, b) => {
        if (!segments.length) return;
        ctx.globalAlpha = 0.32 + b * 0.16;
        ctx.lineWidth = Math.min(gap * 0.82, 0.55 + b * 0.32);
        ctx.strokeStyle = ink;
        ctx.beginPath();
        for (let i = 0; i < segments.length; i += 3) { ctx.moveTo(segments[i], segments[i + 2]); ctx.lineTo(segments[i + 1], segments[i + 2]); }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(205,246,255,.85)";
      for (let i = 0; i < coast.length; i += 3) {
        const a = 0.25 + coast[i + 2] * 0.75;
        ctx.globalAlpha = a;
        ctx.fillRect(coast[i] - 0.7, coast[i + 1] - 0.7, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;

      // Graticule.
      ctx.strokeStyle = "rgba(160,215,235,.1)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let lon = -180; lon < 180; lon += 30) {
        let pen = false;
        for (let lat = -90; lat <= 90; lat += 4) {
          const p = project(unit([lon, lat]));
          if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false;
        }
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        let pen = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = project(unit([lon, lat]));
          if (p[2] > 0) { pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; } else pen = false;
        }
      }
      ctx.stroke();

      // Terminator shade and specular.
      const shade = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      shade.addColorStop(0, "rgba(3,10,18,0)"); shade.addColorStop(0.55, "rgba(3,10,18,.05)"); shade.addColorStop(1, "rgba(3,10,18,.6)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      const spec = ctx.createRadialGradient(cx - R * 0.42, cy - R * 0.46, 0, cx - R * 0.42, cy - R * 0.46, R * 0.7);
      spec.addColorStop(0, "rgba(190,240,255,.13)"); spec.addColorStop(1, "rgba(190,240,255,0)");
      ctx.fillStyle = spec;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      // Rim light.
      ctx.strokeStyle = "rgba(190,240,255,.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      ctx.strokeStyle = "rgba(127,231,214,.16)";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, R + 2.5, Math.PI * 0.85, Math.PI * 1.75); ctx.stroke();

      // Connected routes.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (const route of routes) {
        const k = fract((t + route.offset) / route.period);
        const head = smooth(0, 0.48, k);
        const tail = smooth(0.18, 0.86, k);
        const fade = 1 - smooth(0.84, 1, k);
        if (head <= tail) continue;
        const pts = route.samples.map(s => project(s, s[3]));
        const from = Math.floor(tail * 48), to = Math.ceil(head * 48);
        ctx.lineWidth = 1.25;
        for (let i = from; i < to; i++) {
          const a = pts[i], b = pts[i + 1];
          if (!b || !((a[2] > 0 || a[3]) && (b[2] > 0 || b[3]))) continue;
          const along = (i - from) / Math.max(1, to - from);
          ctx.strokeStyle = `rgba(${Math.round(mix(120, 250, along))},${Math.round(mix(210, 232, along))},${Math.round(mix(255, 190, along))},${(0.15 + along * 0.75) * fade})`;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        if (k < 0.48) {
          const p = pts[Math.min(48, Math.round(head * 48))];
          if (p[2] > 0 || p[3]) sparkle(ctx, p[0], p[1], 3.4, 0.95, true);
        } else if (k < 0.75) {
          const p = pts[48];
          if (p[2] > 0) {
            const since = (k - 0.48) / 0.27;
            ctx.strokeStyle = `rgba(236,210,154,${(1 - since) * 0.8})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.ellipse(p[0], p[1], 3 + since * 16, (3 + since * 16) * 0.55, 0, 0, TAU); ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Hubs.
      for (const [name, ll] of Object.entries(HUBS)) {
        const p = project(unit(ll));
        if (p[2] <= 0.04) continue;
        const a = clamp(p[2] * 2.2);
        if (name === "dc") continue;
        ctx.fillStyle = `rgba(236,210,154,${a * 0.22})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255,244,214,${a})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, TAU); ctx.fill();
      }
      const dc = project(unit(HUBS.dc));
      if (dc[2] > 0.02) {
        const a = clamp(dc[2] * 3);
        const pulse = fract(t * 0.45);
        ctx.strokeStyle = `rgba(127,231,214,${a * (1 - pulse) * 0.9})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(dc[0], dc[1], 8 + pulse * 22, 0, TAU); ctx.stroke();
        ctx.globalAlpha = a;
        const size = compact ? 20 : 24;
        zenMedallion(view, dc[0], dc[1], size / 2, t, { alpha: a, ticks: false, sheen: 0.16 });
        ctx.strokeStyle = "rgba(236,210,154,.85)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(dc[0], dc[1], size * 0.72, 0, TAU); ctx.stroke();
        ctx.fillStyle = "rgba(236,226,200,.92)";
        ctx.fillRect(dc[0] + size * 0.75, dc[1] - 0.5, 12, 1);
        labelPill(ctx, "WASHINGTON, D.C.", dc[0] + size * 0.75 + 12 + (compact ? 6 : 7), dc[1], compact ? 7 : 8, "left", 1.5);
        ctx.globalAlpha = 1;
      }

      // Orbit ring, front half, with two satellites.
      ctx.save();
      ctx.strokeStyle = holoStroke(ctx, cx - orbit.rx, cy, cx + orbit.rx, cy, 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, orbit.rx, orbit.ry, orbit.rot, 0, Math.PI); ctx.stroke();
      for (const [speed, offset] of [[0.22, 0], [0.22, Math.PI]]) {
        const a = t * speed + offset;
        const ex = orbit.rx * Math.cos(a), ey = orbit.ry * Math.sin(a);
        const px = cx + ex * Math.cos(orbit.rot) - ey * Math.sin(orbit.rot);
        const py = cy + ex * Math.sin(orbit.rot) + ey * Math.cos(orbit.rot);
        const front = Math.sin(a) > 0;
        const inside = Math.hypot(px - cx, py - cy) < R;
        if (!front && inside) continue;
        sparkle(ctx, px, py, front ? 3.2 : 2.2, front ? 0.95 : 0.5, false);
      }
      ctx.restore();

      // Typography.
      const inset = plateFrame(ctx, w, h, 1, wide ? "THE ARSENAL COLLECTION · ENGRAVED WORLD" : "");
      if (wide) {
        const size = clamp(h * 0.085, 24, 58);
        const x = Math.max(inset + 26, w * 0.065);
        eyebrow(ctx, x, h * 0.34, "ZEN AI CO · ARSENAL", clamp(w * 0.0085, 7, 9.5));
        headline(ctx, x, h * 0.34 + size * 1.45, size, ["Intelligence,", "without borders."]);
        ctx.font = `400 ${clamp(w * 0.0095, 8, 11)}px ${FONT.sans}`;
        ctx.fillStyle = "rgba(196,214,214,.72)";
        ctx.textBaseline = "top";
        const y = h * 0.34 + size * 2.9;
        ctx.fillText("Agents, knowledge and work —", x, y);
        ctx.fillText("connected across every timezone.", x, y + clamp(w * 0.0095, 8, 11) * 1.6);
      } else {
        if (w >= 430) eyebrow(ctx, inset + 16, inset + 34, "INTELLIGENCE, WITHOUT BORDERS", 7.5);
      }
      ctx.strokeStyle = "rgba(231,199,131,.18)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(inset + 10, h - inset - 26); ctx.lineTo(w - inset - 10, h - inset - 26); ctx.stroke();
      microprint(view, "ZEN AI CO · CONNECTED INTELLIGENCE · ARSENAL.WORLD · LEARN · BUILD · DEPLOY · PROVE · ", h - inset - 15, t, 12);
    },
  };
}

/* ───────────────────────── Scene 02 · Crystal knowledge vault ───────────────────────── */

const CUBE_V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const CUBE_F = [[0, 1, 2, 3, [0, 0, -1]], [5, 4, 7, 6, [0, 0, 1]], [4, 0, 3, 7, [-1, 0, 0]], [1, 5, 6, 2, [1, 0, 0]], [3, 2, 6, 7, [0, 1, 0]], [4, 5, 1, 0, [0, -1, 0]]];
const CUBE_E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

function vaultScene(view) {
  const stars = makeStars(120, 19);
  const seal = image(ASSET.seal);
  const r = rng(41);
  const shards = Array.from({ length: 11 }, (_, i) => ({
    radius: 1.75 + r() * 0.75, tilt: (r() - 0.5) * 0.9, speed: (0.16 + r() * 0.16) * (i % 3 === 0 ? -1 : 1),
    phase: r() * TAU, size: 0.16 + r() * 0.12, spin: (r() - 0.5) * 1.4, y: (r() - 0.5) * 0.9, hue: r(),
  }));
  const motes = Array.from({ length: 70 }, () => ({ a: r() * TAU, rad: 0.4 + r() * 1.9, y: r(), v: 0.04 + r() * 0.09, s: 0.4 + r() * 1.2 }));

  return {
    ready: Promise.all([seal.promise, fontsReady()]),
    still: 3.4,
    draw(t) {
      const { ctx, w, h } = view;
      const wide = w / h > 1.35;
      backdrop(ctx, w, h, "violet");
      drawStars(ctx, w, h, stars, t, 0.7);
      const cx = wide ? w * 0.62 : w / 2;
      const cy = wide ? h * 0.47 : h * 0.47;
      const s = wide ? Math.min(h * 0.2, w * 0.14) : Math.min(w * 0.22, h * 0.19);
      const yaw = t * 0.34 + 0.6;
      const pitch = -0.42 + Math.sin(t * 0.37) * 0.09;
      const cy1 = Math.cos(yaw), sy1 = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const dist = s * 7;
      const rotate = ([x, y, z]) => {
        const x1 = x * cy1 + z * sy1, z1 = -x * sy1 + z * cy1;
        const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        return [x1, y2, z2];
      };
      const project = ([x, y, z]) => { const f = dist / (dist - z); return [cx + x * f, cy - y * f, z, f]; };

      // Light beams from above.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(t * 0.21 + i * 1.7) * s * 0.35;
        const x = cx + (i - 2) * s * 0.55 + sway;
        const beam = ctx.createLinearGradient(x, 0, x, cy + s * 1.8);
        beam.addColorStop(0, "rgba(150,200,255,0)"); beam.addColorStop(0.5, "rgba(150,210,255,.045)"); beam.addColorStop(1, "rgba(150,210,255,0)");
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(x - s * 0.08, 0); ctx.lineTo(x + s * 0.08, 0); ctx.lineTo(x + s * 0.7, cy + s * 1.8); ctx.lineTo(x - s * 0.7, cy + s * 1.8); ctx.fill();
      }
      ctx.restore();

      // Pedestal.
      const fy = cy + s * 1.95;
      const pool = ctx.createRadialGradient(cx, fy, 0, cx, fy, s * 2.4);
      pool.addColorStop(0, "rgba(127,231,214,.32)"); pool.addColorStop(0.4, "rgba(100,150,255,.1)"); pool.addColorStop(1, "rgba(100,150,255,0)");
      ctx.fillStyle = pool;
      ctx.save(); ctx.translate(cx, fy); ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(0, 0, s * 2.4, 0, TAU); ctx.restore(); ctx.fill();
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = `rgba(236,210,154,${0.42 - i * 0.08})`;
        ctx.setLineDash(i % 2 ? [1, 4] : [18, 5, 2, 5]);
        ctx.lineDashOffset = (i % 2 ? -1 : 1) * t * 12;
        ctx.beginPath(); ctx.ellipse(cx, fy, s * (1.25 + i * 0.32), s * (0.24 + i * 0.065), 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();

      // Orbiting knowledge cards.
      const cards = shards.map(card => {
        const a = card.phase + t * card.speed;
        const p = [Math.cos(a) * card.radius, card.y + Math.sin(a) * card.radius * card.tilt * 0.4, Math.sin(a) * card.radius];
        const q = [p[0], p[1] * cp - p[2] * sp, p[1] * sp + p[2] * cp];
        return { card, q: project([q[0] * s, q[1] * s, q[2] * s]), a };
      });
      const drawCard = ({ card, q, a }) => {
        const size = card.size * s * q[3];
        const depth = clamp(0.35 + (q[2] / (s * 2.6)) * 0.65, 0.18, 1);
        ctx.save();
        ctx.translate(q[0], q[1]);
        ctx.rotate(card.spin * t * 0.4 + a * 0.2);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(a * 1.3))), 1);
        ctx.globalAlpha = depth;
        const cw = size * 0.78, ch = size;
        const fill = ctx.createLinearGradient(-cw, -ch, cw, ch);
        fill.addColorStop(0, "rgba(200,240,255,.28)"); fill.addColorStop(1, "rgba(120,110,230,.08)");
        ctx.fillStyle = fill;
        ctx.strokeStyle = card.hue > 0.5 ? "rgba(236,210,154,.85)" : "rgba(160,235,255,.85)";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.rect(-cw / 2, -ch / 2, cw, ch); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(230,245,255,.6)";
        for (let i = 0; i < 4; i++) ctx.fillRect(-cw * 0.32, -ch * 0.28 + i * ch * 0.16, cw * (i === 0 ? 0.64 : 0.44 + (i % 2) * 0.16), Math.max(0.6, ch * 0.04));
        ctx.restore();
      };
      cards.filter(c => c.q[2] < 0).forEach(drawCard);

      // Cube geometry.
      const verts = CUBE_V.map(v => rotate([v[0] * s, v[1] * s, v[2] * s]));
      const pts = verts.map(project);
      const faces = CUBE_F.map(([a, b, c, d, n], index) => {
        const nr = rotate(n);
        return { index, ids: [a, b, c, d], nz: nr[2], light: clamp(0.5 + nr[0] * -0.4 + nr[1] * 0.5 + nr[2] * 0.4), depth: (verts[a][2] + verts[b][2] + verts[c][2] + verts[d][2]) / 4 };
      }).sort((p, q) => p.depth - q.depth);
      const path = ids => { ctx.beginPath(); ids.forEach((id, i) => i ? ctx.lineTo(pts[id][0], pts[id][1]) : ctx.moveTo(pts[id][0], pts[id][1])); ctx.closePath(); };

      for (const face of faces.filter(f => f.nz <= 0)) {
        path(face.ids);
        const [p0, , p2] = face.ids.map(id => pts[id]);
        const g = ctx.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
        g.addColorStop(0, "rgba(70,130,190,.2)"); g.addColorStop(1, "rgba(40,50,120,.12)");
        ctx.fillStyle = g; ctx.fill();
      }
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(140,200,235,.3)";
      for (const [a, b] of CUBE_E) {
        const back = faces.filter(f => f.nz > 0).every(f => !(f.ids.includes(a) && f.ids.includes(b)));
        if (!back) continue;
        ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
      }

      // Suspended seal.
      const core = s * 1.42;
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, core * 1.1);
      glow.addColorStop(0, "rgba(160,245,230,.5)"); glow.addColorStop(0.5, "rgba(110,180,255,.14)"); glow.addColorStop(1, "rgba(110,180,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, core * 1.1, 0, TAU); ctx.fill();
      const bob = Math.sin(t * 0.9) * s * 0.035;
      if (drawable(seal)) ctx.drawImage(seal.img, cx - core / 2, cy + bob - core / 2, core, core);
      zenMedallion(view, cx, cy + bob, core * 0.262, t, { ticks: true, sheen: 0.1 });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ring = core * 0.6;
      for (let i = 0; i < 72; i++) {
        const a0 = (i / 72) * TAU + t * 0.6;
        ctx.strokeStyle = `hsla(${(i * 5 + t * 40) % 360},85%,72%,.22)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(cx, cy + bob, ring, a0, a0 + TAU / 90); ctx.stroke();
      }
      ctx.restore();

      // Front glass with travelling specular bands.
      for (const face of faces.filter(f => f.nz > 0)) {
        const quad = face.ids.map(id => pts[id]);
        path(face.ids);
        const g = ctx.createLinearGradient(quad[0][0], quad[0][1], quad[2][0], quad[2][1]);
        g.addColorStop(0, `rgba(205,245,255,${0.06 + face.light * 0.1})`);
        g.addColorStop(1, `rgba(140,130,255,${0.02 + face.light * 0.05})`);
        ctx.fillStyle = g; ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        const u = fract(yaw / TAU * 1.6 + face.index * 0.27);
        const bx = mix(quad[0][0], quad[2][0], u), by = mix(quad[0][1], quad[2][1], u);
        const dx = quad[2][0] - quad[0][0], dy = quad[2][1] - quad[0][1];
        const len = Math.hypot(dx, dy) || 1;
        const band = ctx.createLinearGradient(bx - dx / len * s * 0.4, by - dy / len * s * 0.4, bx + dx / len * s * 0.4, by + dy / len * s * 0.4);
        band.addColorStop(0, "rgba(255,255,255,0)"); band.addColorStop(0.5, `rgba(240,250,255,${0.12 + face.light * 0.2})`); band.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = band;
        ctx.fillRect(cx - s * 3, cy - s * 3, s * 6, s * 6);
        ctx.restore();
      }
      ctx.save();
      ctx.lineCap = "round";
      for (const [a, b] of CUBE_E) {
        const front = faces.some(f => f.nz > 0 && f.ids.includes(a) && f.ids.includes(b));
        if (!front) continue;
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(127,231,214,.16)";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
        const edge = ctx.createLinearGradient(pts[a][0], pts[a][1], pts[b][0], pts[b][1]);
        edge.addColorStop(0, "rgba(250,236,196,.95)"); edge.addColorStop(0.5, "rgba(196,240,255,.95)"); edge.addColorStop(1, "rgba(236,206,150,.95)");
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      pts.forEach((p, i) => {
        if (p[2] < -s * 0.2) return;
        const tw = 0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.9);
        sparkle(ctx, p[0], p[1], 2.4 + tw * 3.2, 0.35 + tw * 0.6, i % 2 === 0);
      });
      ctx.restore();

      cards.filter(c => c.q[2] >= 0).forEach(drawCard);

      // Rising motes.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const mote of motes) {
        const life = fract(mote.y + t * mote.v);
        const a = mote.a + t * 0.2;
        const x = cx + Math.cos(a) * mote.rad * s;
        const y = fy - life * s * 4.2;
        const alpha = Math.sin(life * Math.PI) * 0.7;
        ctx.fillStyle = `rgba(200,240,255,${alpha})`;
        ctx.fillRect(x, y, mote.s, mote.s);
      }
      ctx.restore();

      const inset = plateFrame(ctx, w, h, 2, wide ? "THE ARSENAL COLLECTION · CRYSTAL KNOWLEDGE VAULT" : "");
      if (wide) {
        const size = clamp(h * 0.08, 22, 54);
        const x = Math.max(inset + 26, w * 0.065);
        eyebrow(ctx, x, h * 0.34, "ARSENAL · KNOWLEDGE", clamp(w * 0.0085, 7, 9.5));
        headline(ctx, x, h * 0.34 + size * 1.45, size, ["Your knowledge,", "held in light."]);
        ctx.font = `400 ${clamp(w * 0.0085, 7, 9.5)}px ${FONT.mono}`;
        ctx.fillStyle = "rgba(196,214,214,.62)";
        ctx.textBaseline = "top";
        ["DOCUMENTS", "POLICIES", "RESEARCH", "PLAYBOOKS"].forEach((item, i) => {
          const yy = h * 0.34 + size * 2.85 + i * clamp(w * 0.0085, 7, 9.5) * 2.1;
          ctx.fillStyle = "rgba(236,210,154,.7)";
          ctx.fillRect(x, yy + 4, 5, 1);
          ctx.fillStyle = "rgba(196,214,214,.66)";
          tracked(ctx, item, x + 12, yy, 1.8);
        });
      } else {
        if (w >= 430) eyebrow(ctx, inset + 16, inset + 34, "YOUR KNOWLEDGE, HELD IN LIGHT", 7.5);
      }
      ctx.fillStyle = "rgba(236,210,154,.55)";
      ctx.font = `400 ${clamp(w * 0.0085, 6.5, 8.5)}px ${FONT.mono}`;
      ctx.textBaseline = "middle";
      tracked(ctx, w < 430 ? "ARSENAL · CRYSTAL ARCHIVE" : "ARSENAL · CRYSTAL ARCHIVE · YOUR WORK · YOUR WORLD", cx, Math.min(h - inset - 16, fy + s * 0.75), 1.6, "center");
    },
  };
}

/* ───────────────────────── Scene 04 · Agent constellation ───────────────────────── */

const AGENTS = [
  ["Research", "M7 3h9l5 5v17H7zM16 3v6h5M11 13h6m-6 5h6", ["Scanning sources", "Synthesizing", "Brief ready"]],
  ["Content", "m6 23 3-9L21 2l5 5-12 12-8 4ZM9 14l5 5", ["Outlining", "Drafting", "Polished"]],
  ["Knowledge", "M3 5q7-3 12 1 5-4 12-1v19q-7-3-12 0-5-3-12 0V5Zm12 1v18", ["Indexing", "Grounding", "Cited"]],
  ["Operations", "M5 6h20M5 15h20M5 24h20M10 3v6m10 3v6M11 21v6", ["Routing", "Coordinating", "Handed off"]],
  ["Code", "m10 6-7 9 7 9m10-18 7 9-7 9M17 3l-4 24", ["Planning", "Building", "Tests pass"]],
  ["Delivery", "M3 14 27 3l-9 24-5-9-10-4Zm10 4L27 3", ["Packaging", "Reviewing", "Delivered"]],
];

function rosette(size, ratio, colorA, colorB, petals = 30) {
  const c = layer(size * ratio, size * ratio);
  const g = c.getContext("2d");
  g.scale(ratio, ratio);
  g.translate(size / 2, size / 2);
  const grad = g.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  grad.addColorStop(0, colorA); grad.addColorStop(0.5, "rgba(236,214,160,.9)"); grad.addColorStop(1, colorB);
  g.strokeStyle = grad;
  g.lineWidth = Math.max(0.45, size / 520);
  for (let i = 0; i < petals; i++) {
    g.save(); g.rotate((i / petals) * Math.PI);
    g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(0, 0, size * 0.46, size * 0.28, 0, 0, TAU); g.stroke();
    g.restore();
  }
  g.globalAlpha = 0.7;
  g.beginPath(); g.arc(0, 0, size * 0.485, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, size * 0.25, 0, TAU); g.stroke();
  return c;
}

function fleetScene(view) {
  const stars = makeStars(110, 23);
  const glyphs = AGENTS.map(([, d]) => (typeof Path2D === "function" ? new Path2D(d) : null));
  let rose = null, roseKey = "";
  return {
    ready: fontsReady(),
    still: 5.5,
    draw(t) {
      const { ctx, w, h, ratio, compact } = view;
      const wide = w / h > 1.35;
      backdrop(ctx, w, h, "teal");
      drawStars(ctx, w, h, stars, t, 0.6);
      const cx = w / 2, cy = h * (wide ? 0.53 : 0.5);

      // Perspective deck.
      ctx.save();
      const horizon = cy + h * 0.02;
      const deck = ctx.createLinearGradient(0, horizon, 0, h);
      deck.addColorStop(0, "rgba(127,231,214,0)"); deck.addColorStop(0.45, "rgba(127,231,214,.1)"); deck.addColorStop(1, "rgba(127,231,214,.035)");
      ctx.strokeStyle = deck;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = -12; i <= 12; i++) { ctx.moveTo(cx + i * w * 0.012, horizon); ctx.lineTo(cx + i * w * 0.16, h); }
      const scroll = fract(t * 0.18);
      for (let i = 0; i < 9; i++) {
        const k = (i + scroll) / 9;
        const y = horizon + (h - horizon) * k * k;
        ctx.moveTo(0, y); ctx.lineTo(w, y);
      }
      ctx.stroke();
      const sheet = ctx.createRadialGradient(cx, horizon, 0, cx, horizon, w * 0.5);
      sheet.addColorStop(0, "rgba(127,231,214,.07)"); sheet.addColorStop(1, "rgba(127,231,214,0)");
      ctx.fillStyle = sheet;
      ctx.save(); ctx.translate(cx, horizon); ctx.scale(1, 0.16); ctx.beginPath(); ctx.arc(0, 0, w * 0.5, 0, TAU); ctx.restore(); ctx.fill();
      ctx.restore();

      // Reserve room for legible names and the engraved border on narrow stages.
      const small = w < 720;
      const tagWidth = Math.min(118, w * 0.28);
      const rx = small ? Math.min(w * 0.34, cx - tagWidth / 2 - 14) : Math.min(w * 0.36, h * 0.78);
      const ry = small ? h * 0.29 : h * 0.27;
      const coreSize = Math.min(w, h) * (wide ? 0.34 : 0.3);
      const key = `${Math.round(coreSize)}|${ratio}`;
      if (roseKey !== key) { rose = rosette(coreSize, ratio, "rgba(135,214,198,.9)", "rgba(169,163,209,.9)", 28); roseKey = key; }

      // Orbit path.
      ctx.save();
      ctx.strokeStyle = holoStroke(ctx, cx - rx, cy, cx + rx, cy, 0.28);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 6]);
      ctx.lineDashOffset = -t * 10;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
      ctx.restore();

      const nodes = AGENTS.map(([name, , states], i) => {
        const a = (i / AGENTS.length) * TAU + (small ? Math.sin(t * 0.65) * 0.055 : t * 0.075 + 0.35);
        const z = Math.sin(a);
        return { i, name, states, a, z, x: cx + Math.cos(a) * rx, y: cy + z * ry, scale: 0.78 + 0.22 * (z + 1) / 2 };
      });

      const link = (node, alpha) => {
        const mx = (cx + node.x) / 2, my = Math.min(cy, node.y) - ry * 0.55;
        ctx.strokeStyle = `rgba(150,220,230,${0.22 * alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(mx, my, node.x, node.y); ctx.stroke();
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < 2; k++) {
          const out = k === 0;
          const u = fract(t * 0.32 + node.i * 0.21 + k * 0.5);
          const s = out ? u : 1 - u;
          const px = (1 - s) * (1 - s) * cx + 2 * (1 - s) * s * mx + s * s * node.x;
          const py = (1 - s) * (1 - s) * cy + 2 * (1 - s) * s * my + s * s * node.y;
          const g = ctx.createRadialGradient(px, py, 0, px, py, 7);
          const c = out ? "236,210,154" : "127,231,214";
          g.addColorStop(0, `rgba(${c},${0.95 * alpha})`); g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(px - 7, py - 7, 14, 14);
        }
        ctx.restore();
      };
      const card = node => {
        const s = node.scale * (compact ? 0.82 : 1) * clamp(w / 900, 0.72, 1.18);
        const cw = small ? tagWidth : 132 * s, ch = small ? clamp(w * 0.1, 29, 42) : 70 * s;
        const alpha = small ? 0.95 : 0.62 + 0.38 * (node.z + 1) / 2;
        const x = node.x - cw / 2, y = node.y - ch / 2;
        ctx.save();
        ctx.globalAlpha = alpha;
        const g = ctx.createLinearGradient(x, y, x + cw, y + ch);
        g.addColorStop(0, "rgba(30,62,78,.94)"); g.addColorStop(1, "rgba(9,24,38,.94)");
        ctx.fillStyle = g;
        ctx.strokeStyle = "rgba(190,214,190,.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, cw, ch, 8 * s); else ctx.rect(x, y, cw, ch);
        ctx.fill(); ctx.stroke();
        const phase = fract(t / 9 + node.i * 0.17);
        const stage = phase < 0.4 ? 0 : phase < 0.8 ? 1 : 2;
        const progress = stage === 2 ? 1 : (phase % 0.4) / 0.4;
        if (small) {
          ctx.font = `600 ${clamp(w * 0.037, 11, 15)}px ${FONT.sans}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#f5efdc";
          ctx.fillText(node.name, node.x, node.y - 1, cw - 8);
          ctx.fillStyle = stage === 2 ? "#eaca86" : "#78d7c6";
          ctx.fillRect(x + 6, y + ch - 4, (cw - 12) * (stage + progress) / 3, 1.5);
          ctx.restore();
          return;
        }
        const ix = x + 22 * s, iy = node.y;
        ctx.strokeStyle = "rgba(127,231,214,.18)";
        ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.arc(ix, iy, 15 * s, 0, TAU); ctx.stroke();
        ctx.strokeStyle = stage === 2 ? "rgba(236,210,154,.95)" : "rgba(127,231,214,.95)";
        ctx.beginPath(); ctx.arc(ix, iy, 15 * s, -Math.PI / 2, -Math.PI / 2 + TAU * (stage === 2 ? 1 : (stage + progress) / 2)); ctx.stroke();
        if (glyphs[node.i]) {
          ctx.save();
          ctx.translate(ix - 9 * s, iy - 9 * s);
          ctx.scale(0.6 * s, 0.6 * s);
          ctx.strokeStyle = "#e3cd9a";
          ctx.lineWidth = 1.6;
          ctx.lineJoin = "round"; ctx.lineCap = "round";
          ctx.stroke(glyphs[node.i]);
          ctx.restore();
        }
        ctx.textBaseline = "alphabetic";
        ctx.font = `600 ${12.5 * s}px ${FONT.sans}`;
        ctx.fillStyle = "#eee6cf";
        ctx.fillText(node.name, x + 44 * s, y + ch * 0.45);
        ctx.font = `400 ${8 * s}px ${FONT.mono}`;
        ctx.fillStyle = stage === 2 ? "rgba(236,210,154,.95)" : "rgba(150,215,205,.9)";
        tracked(ctx, `${stage === 2 ? "✓ " : ""}${node.states[stage].toUpperCase()}`, x + 44 * s, y + ch * 0.72, 0.6 * s);
        ctx.restore();
      };

      const back = nodes.filter(n => n.z < 0), front = nodes.filter(n => n.z >= 0);
      back.forEach(n => link(n, 0.55));
      back.forEach(card);

      // Core.
      const pulse = fract(t * 0.5);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreSize * 0.7);
      halo.addColorStop(0, "rgba(127,231,214,.32)"); halo.addColorStop(0.5, "rgba(100,120,255,.1)"); halo.addColorStop(1, "rgba(100,120,255,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * 0.7, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(236,210,154,${(1 - pulse) * 0.6})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, coreSize * (0.22 + pulse * 0.4), 0, TAU); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.08);
      ctx.drawImage(rose, -coreSize / 2, -coreSize / 2, coreSize, coreSize);
      ctx.rotate(-t * 0.2);
      ctx.globalAlpha = 0.55;
      ctx.drawImage(rose, -coreSize * 0.3, -coreSize * 0.3, coreSize * 0.6, coreSize * 0.6);
      ctx.restore();
      zenMedallion(view, cx, cy, coreSize * 0.19, t, { ticks: true, sheen: 0.11 });
      ctx.font = `400 ${clamp(w * 0.008, 6.5, 8.5)}px ${FONT.mono}`;
      ctx.fillStyle = "rgba(236,210,154,.8)";
      ctx.textBaseline = "middle";
      if (!small) tracked(ctx, "ONE DIRECTION", cx, cy + coreSize * 0.56, 2, "center");

      front.forEach(n => link(n, 1));
      front.forEach(card);

      const inset = plateFrame(ctx, w, h, 4, "");
      ctx.textBaseline = "middle";
      ctx.font = `500 ${clamp(w * 0.022, 15, 24)}px ${FONT.display}`;
      ctx.fillStyle = goldFill(ctx, inset + 16, 0, inset + 200, 0);
      tracked(ctx, "ARSENAL", inset + 16, inset + (small ? 17 : 26), clamp(w * 0.006, 3, 7));
      ctx.font = `400 ${clamp(w * 0.0085, 7, 9)}px ${FONT.mono}`;
      ctx.fillStyle = "rgba(160,200,200,.75)";
      if (!small) tracked(ctx, "YOUR AGENTS. COORDINATED.", w - inset - 16, inset + 42, 1.6, "right");
      ctx.strokeStyle = "rgba(185,198,167,.2)";
      const rule = inset + (small ? 29 : 52);
      ctx.beginPath(); ctx.moveTo(inset + 12, rule); ctx.lineTo(w - inset - 12, rule); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(inset + 12, h - inset - 26); ctx.lineTo(w - inset - 12, h - inset - 26); ctx.stroke();
      ctx.fillStyle = "#c7c38d";
      ctx.beginPath(); ctx.arc(inset + 18, h - inset - 14, 2, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(170,190,170,.8)";
      ctx.font = `400 ${clamp(w * 0.0078, 6.5, 8.5)}px ${FONT.mono}`;
      tracked(ctx, "ONE CONNECTED ENVIRONMENT", inset + 26, h - inset - 14, 1.4);
      if (w > 480) tracked(ctx, "CONCEPTUAL VISUALIZATION", w - inset - 16, h - inset - 14, 1.4, "right");
    },
  };
}

/* ───────────────────────── Scene 05 · Intelligence in motion (U.S.) ───────────────────────── */

const US = [[-124.7,48.4],[-123.2,48.2],[-122.8,49],[-117,49],[-110,49],[-104,49],[-97.2,49],[-95.15,49],[-95.15,49.38],[-94.8,49.3],[-93,48.6],[-91,48.2],[-89.6,48],[-88.4,48.3],[-86.5,47],[-84.6,46.5],[-84.1,46.2],[-83.4,45.4],[-82.4,43],[-82.8,42.3],[-83.2,42],[-81.5,41.8],[-79.8,42.3],[-79,42.8],[-79.2,43.4],[-76.8,43.6],[-76.2,44.2],[-74.7,45],[-71.5,45],[-70.8,45.4],[-70,46.7],[-69.2,47.45],[-68.2,47.35],[-67.8,47.1],[-67.8,45.7],[-67.1,45.1],[-67,44.8],[-68.8,44.3],[-70.2,43.7],[-70.7,42.9],[-70.5,41.8],[-71.9,41.3],[-73.7,40.9],[-74,40.5],[-74.1,39.7],[-74.9,38.9],[-75.5,39.4],[-75.1,38.5],[-75.9,37.3],[-76,36.9],[-75.7,35.5],[-76.5,34.7],[-77.9,33.9],[-79.2,33.2],[-80.8,32.1],[-81.4,30.7],[-80.6,28.4],[-80.1,26.9],[-80.4,25.2],[-81.1,25.1],[-81.8,26.1],[-82.7,27.6],[-82.8,29.1],[-83.7,29.9],[-85.3,29.7],[-86.4,30.4],[-88,30.4],[-89.6,30.2],[-89.4,29.2],[-90.2,29.1],[-91.5,29.5],[-93.2,29.8],[-94.7,29.4],[-96.4,28.3],[-97.2,27.4],[-97.4,26],[-99.1,26.4],[-99.5,27.5],[-100.3,28.3],[-101.4,29.8],[-102.7,29.7],[-103.4,29],[-104.5,29.6],[-106.5,31.8],[-108.2,31.8],[-108.2,31.33],[-111.1,31.33],[-114.8,32.5],[-117.1,32.53],[-117.3,33.1],[-118.5,34],[-119.6,34.4],[-120.6,34.5],[-121.9,36.6],[-122.5,37.8],[-123,38.3],[-123.7,38.95],[-124.4,40.4],[-124.2,42],[-124.5,42.8],[-124.1,43.4],[-123.9,45.5],[-124,46.2],[-124.1,47],[-124.7,48.4]];
const CITIES = [[-76.61,39.29],[-77.44,37.54],[-75.17,39.95],[-74,40.71],[-80,40.44],[-80.84,35.23],[-71.06,42.36],[-83.05,42.33],[-84.39,33.75],[-86.78,36.16],[-81.38,28.54],[-87.63,41.88],[-90.2,38.63],[-80.19,25.76],[-90.07,29.95],[-94.58,39.1],[-93.27,44.98],[-95.94,41.26],[-96.8,32.78],[-95.37,29.76],[-97.74,30.27],[-104.99,39.74],[-106.65,35.08],[-111.89,40.76],[-112.07,33.45],[-115.14,36.17],[-116.2,43.62],[-118.24,34.05],[-122.42,37.77],[-122.68,45.52],[-122.33,47.61]];
const ORIGIN = [-77.04, 38.91];
const ALBERS = (() => {
  const p1 = 29.5 * DEG, p2 = 45.5 * DEG, p0 = 37.5 * DEG, l0 = -96 * DEG;
  const n = (Math.sin(p1) + Math.sin(p2)) / 2;
  const C = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1);
  const r0 = Math.sqrt(C - 2 * n * Math.sin(p0)) / n;
  return {
    forward(lon, lat) { const r = Math.sqrt(C - 2 * n * Math.sin(lat * DEG)) / n, th = n * (lon * DEG - l0); return [r * Math.sin(th), r0 - r * Math.cos(th)]; },
    inverse(x, y) { const r = Math.hypot(x, r0 - y), th = Math.atan2(x, r0 - y); return [(l0 + th / n) / DEG, Math.asin(clamp((C - (r * n) ** 2) / (2 * n), -1, 1)) / DEG]; },
  };
})();
const US_PROJ = US.map(([lon, lat]) => ALBERS.forward(lon, lat));
const US_BOUNDS = US_PROJ.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [Infinity, Infinity, -Infinity, -Infinity]);

function reachScene(view) {
  const stars = makeStars(90, 31);
  let model = null, modelKey = "";

  function build() {
    const { w, h, ratio, compact } = view;
    const wide = w / h > 1.35;
    const box = wide ? [w * 0.3, h * 0.13, w * 0.66, h * 0.72] : [w * 0.06, h * 0.2, w * 0.88, h * 0.58];
    const bw = US_BOUNDS[2] - US_BOUNDS[0], bh = US_BOUNDS[3] - US_BOUNDS[1];
    const scale = Math.min(box[2] / bw, box[3] / bh);
    const ox = box[0] + (box[2] - bw * scale) / 2, oy = box[1] + (box[3] - bh * scale) / 2;
    const toScreen = ([x, y]) => [ox + (x - US_BOUNDS[0]) * scale, oy + (US_BOUNDS[3] - y) * scale];
    const fromScreen = (sx, sy) => ALBERS.inverse((sx - ox) / scale + US_BOUNDS[0], US_BOUNDS[3] - (sy - oy) / scale);
    const outline = US_PROJ.map(toScreen);
    const mapW = bw * scale, mapH = bh * scale;

    // Rasterize the border, then intersect with real coastline and lakes.
    const cell = compact ? 2.4 : 1.8;
    const gw = Math.ceil(mapW / cell) + 2, gh = Math.ceil(mapH / cell) + 2;
    const raster = layer(gw, gh);
    const rg = raster.getContext("2d", { willReadFrequently: true });
    rg.fillStyle = "#fff";
    rg.beginPath();
    outline.forEach(([x, y], i) => { const px = (x - ox) / cell + 1, py = (y - oy) / cell + 1; i ? rg.lineTo(px, py) : rg.moveTo(px, py); });
    rg.fill();
    const alpha = rg.getImageData(0, 0, gw, gh).data;
    raster.width = raster.height = 0;
    const mask = new Uint8Array(gw * gh);
    for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
      if (alpha[(gy * gw + gx) * 4 + 3] < 128) continue;
      const [lon, lat] = fromScreen(ox + (gx - 1 + 0.5) * cell, oy + (gy - 1 + 0.5) * cell);
      mask[gy * gw + gx] = !land || isLand(lon, lat) ? 1 : 0;
    }
    const inside = (sx, sy) => {
      const gx = Math.floor((sx - ox) / cell + 1), gy = Math.floor((sy - oy) / cell + 1);
      return gx >= 0 && gy >= 0 && gx < gw && gy < gh && mask[gy * gw + gx] === 1;
    };
    const origin = toScreen(ALBERS.forward(...ORIGIN));
    const maxD = Math.hypot(mapW, mapH) * 0.92;
    const gap = compact ? 3.2 : 2.7, step = cell;
    const chunks = [];
    const shore = [];
    for (let sy = oy + gap / 2; sy < oy + mapH; sy += gap) {
      let start = null, previous = false;
      for (let sx = ox; sx <= ox + mapW + step; sx += step) {
        const here = inside(sx, sy);
        if (here !== previous && start !== null && !here) shore.push(sx, sy);
        if (here && start === null) { start = sx; if (sx > ox + 1) shore.push(sx, sy); }
        if (start !== null && (!here || sx - start > 9)) {
          const end = here ? sx : sx - step * 0.4;
          const mx = (start + end) / 2;
          const d = Math.hypot(mx - origin[0], (sy - origin[1]) * 1.1) / maxD;
          // Concentric isolines engraved around Washington, D.C.
          const relief = Math.pow(0.5 + 0.5 * Math.cos(d * TAU * 11), 3);
          chunks.push(start, end, sy, d, relief);
          start = here ? sx : null;
        }
        previous = here;
      }
    }

    // Static engraving: graticule, contour echoes, border.
    const plate = layer(w * ratio, h * ratio);
    const g = plate.getContext("2d");
    g.scale(ratio, ratio);
    g.strokeStyle = "rgba(150,210,230,.07)";
    g.lineWidth = 0.6;
    g.beginPath();
    for (let lon = -130; lon <= -60; lon += 5) for (let lat = 22; lat <= 52; lat += 1) {
      const p = toScreen(ALBERS.forward(lon, lat));
      lat === 22 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]);
    }
    for (let lat = 25; lat <= 50; lat += 5) for (let lon = -130; lon <= -60; lon += 1) {
      const p = toScreen(ALBERS.forward(lon, lat));
      lon === -130 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]);
    }
    g.stroke();
    const trace = () => { g.beginPath(); outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    [[30, 0.035], [20, 0.05], [12, 0.07], [6, 0.1]].forEach(([width, a]) => {
      trace(); g.strokeStyle = `rgba(89,195,255,${a})`; g.lineWidth = width; g.setLineDash(width > 10 ? [1.2, 3] : []); g.stroke();
    });
    g.setLineDash([]);
    trace(); g.fillStyle = "#051321"; g.fill();
    trace(); g.strokeStyle = "rgba(200,240,255,.8)"; g.lineWidth = 1.1; g.stroke();
    g.fillStyle = "rgba(200,240,255,.55)";
    for (let i = 0; i < shore.length; i += 2) g.fillRect(shore[i] - 0.6, shore[i + 1] - 0.6, 1.2, 1.2);

    const cities = CITIES.map(ll => toScreen(ALBERS.forward(...ll)))
      .map(p => ({ p, d: Math.hypot(p[0] - origin[0], (p[1] - origin[1]) * 2) }))
      .sort((a, b) => a.d - b.d);
    return { wide, box, ox, oy, mapW, mapH, outline, chunks, plate, origin, cities };
  }

  return {
    ready: Promise.all([loadLand(), fontsReady()]),
    still: 6.4,
    resize() { modelKey = ""; },
    draw(t) {
      const { ctx, w, h, ratio, compact } = view;
      const key = `${w}|${h}|${ratio}|${!!land}`;
      if (modelKey !== key) { model = build(); modelKey = key; }
      const { wide, chunks, plate, origin, cities, mapW } = model;
      backdrop(ctx, w, h, "teal");
      drawStars(ctx, w, h, stars, t, 0.5);
      ctx.drawImage(plate, 0, 0, w, h);

      const period = 10;
      const cyc = fract(t / period);
      const fade = 1 - smooth(0.86, 0.995, cyc);
      const wave = cyc * 1.25;
      const buckets = 7;
      const groups = Array.from({ length: buckets }, () => []);
      for (let i = 0; i < chunks.length; i += 5) {
        const d = chunks[i + 3];
        const front = Math.exp(-(((d - wave) / 0.055) ** 2)) * fade;
        const echo = Math.exp(-(((d - wave + 0.28) / 0.09) ** 2)) * 0.45 * fade;
        const tone = clamp(0.2 + chunks[i + 4] * 0.2 + Math.exp(-d * 4.5) * 0.32 + front * 0.85 + echo);
        groups[Math.min(buckets - 1, Math.floor(tone * buckets))].push(chunks[i], chunks[i + 1], chunks[i + 2]);
      }
      const ink = holoStroke(ctx, model.ox, 0, model.ox + mapW, 0, 1);
      groups.forEach((segments, b) => {
        if (!segments.length) return;
        ctx.globalAlpha = 0.22 + b * 0.12;
        ctx.lineWidth = (compact ? 0.75 : 0.65) + b * 0.16;
        ctx.strokeStyle = ink;
        ctx.beginPath();
        for (let i = 0; i < segments.length; i += 3) { ctx.moveTo(segments[i], segments[i + 2]); ctx.lineTo(segments[i + 1], segments[i + 2]); }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Arcs from Washington, D.C.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const n = cities.length;
      cities.forEach(({ p }, i) => {
        const delay = (i / (n - 1)) * 0.6;
        const k = clamp((cyc - delay) / 0.14);
        const dx = p[0] - origin[0], dy = p[1] - origin[1];
        const len = Math.hypot(dx, dy) || 1;
        let nx = -dy / len, ny = dx / len;
        if (ny > 0) { nx = -nx; ny = -ny; }
        const bulge = len * 0.17;
        const qx = (origin[0] + p[0]) / 2 + nx * bulge, qy = (origin[1] + p[1]) / 2 + ny * bulge;
        const at = s => [(1 - s) * (1 - s) * origin[0] + 2 * (1 - s) * s * qx + s * s * p[0], (1 - s) * (1 - s) * origin[1] + 2 * (1 - s) * s * qy + s * s * p[1]];
        if (k > 0) {
          const steps = 26;
          for (let j = 0; j < steps; j++) {
            const s0 = j / steps, s1 = (j + 1) / steps;
            if (s0 > k) break;
            const a = at(s0), b = at(Math.min(s1, k));
            const hue = 175 + s0 * 90;
            ctx.strokeStyle = `hsla(${hue},80%,74%,${(0.3 + 0.5 * (1 - k)) * fade})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          }
          if (k < 1) { const hp = at(k); sparkle(ctx, hp[0], hp[1], 3.2, fade, true); }
        }
        const arrived = k >= 1;
        const since = Math.max(0, cyc - delay - 0.14);
        ctx.fillStyle = `rgba(230,248,255,${(arrived ? 0.95 : 0.25) * (arrived ? fade : 1)})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], arrived ? 1.9 : 1.3, 0, TAU); ctx.fill();
        if (arrived && since < 0.3) {
          ctx.strokeStyle = `rgba(236,210,154,${Math.exp(-since * 10) * fade})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p[0], p[1], 2 + since * mapW * 0.09, 0, TAU); ctx.stroke();
        }
      });
      ctx.restore();

      // Origin seal.
      const beacon = fract(t * 0.35);
      ctx.strokeStyle = `rgba(127,231,214,${(1 - beacon) * 0.85})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(origin[0], origin[1], 12 + beacon * 26, 0, TAU); ctx.stroke();
      const size = compact ? 22 : 28;
      zenMedallion(view, origin[0], origin[1], size / 2, t, { ticks: false, sheen: 0.14 });
      ctx.strokeStyle = "rgba(236,210,154,.9)";
      ctx.beginPath(); ctx.arc(origin[0], origin[1], size * 0.72, 0, TAU); ctx.stroke();
      const labelSize = compact ? 7 : 8;
      const labelX = origin[0] + size * 0.8 + 10;
      if (labelX + 120 < w) labelPill(ctx, "WASHINGTON, D.C.", labelX, origin[1], labelSize, "left");
      else labelPill(ctx, "WASHINGTON, D.C.", origin[0] - size * 0.8 - 8, origin[1] + size * 1.05, labelSize, "right");

      const inset = plateFrame(ctx, w, h, 5, wide ? "THE ARSENAL COLLECTION · INTELLIGENCE IN MOTION" : "");
      if (wide) {
        const size2 = clamp(h * 0.08, 22, 52);
        const x = Math.max(inset + 26, w * 0.055);
        eyebrow(ctx, x, h * 0.34, "ZEN AI CO · CONNECTED", clamp(w * 0.0085, 7, 9.5));
        headline(ctx, x, h * 0.34 + size2 * 1.45, size2, ["Intelligence", "in motion."]);
        ctx.font = `400 ${clamp(w * 0.0095, 8, 11)}px ${FONT.sans}`;
        ctx.fillStyle = "rgba(196,214,214,.72)";
        ctx.textBaseline = "top";
        const y = h * 0.34 + size2 * 2.9;
        ctx.fillText("Coherent waves of capability,", x, y);
        ctx.fillText("radiating from Washington, D.C.", x, y + clamp(w * 0.0095, 8, 11) * 1.6);
      } else {
        eyebrow(ctx, inset + 16, inset + 34, "INTELLIGENCE IN MOTION", 7.5);
      }
      // Compass rose.
      const rr = clamp(Math.min(w, h) * 0.055, 14, 32);
      const rx = w - inset - rr - 18, ryy = h - inset - rr - 38;
      ctx.save();
      ctx.translate(rx, ryy);
      ctx.strokeStyle = "rgba(236,210,154,.5)";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rr * 0.72, 0, TAU); ctx.stroke();
      ctx.rotate(Math.sin(t * 0.3) * 0.06);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(TAU / 8);
        ctx.fillStyle = i % 2 ? "rgba(127,231,214,.45)" : "rgba(236,210,154,.85)";
        const len = i % 2 ? rr * 0.6 : rr * 1.05;
        ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(rr * 0.1, 0); ctx.lineTo(-rr * 0.1, 0); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(236,210,154,.8)";
      ctx.font = `400 ${clamp(w * 0.0075, 6.5, 8)}px ${FONT.mono}`;
      ctx.textBaseline = "middle";
      tracked(ctx, "N", rx, ryy - rr - 8, 0, "center");
      if (w > 480) { ctx.fillStyle = "rgba(170,190,190,.7)"; tracked(ctx, "CONCEPTUAL REACH", rx - rr - 14, ryy, 1.4, "right"); }
      ctx.strokeStyle = "rgba(231,199,131,.18)";
      ctx.beginPath(); ctx.moveTo(inset + 10, h - inset - 26); ctx.lineTo(w - inset - 10, h - inset - 26); ctx.stroke();
      microprint(view, "ZEN AI CO · ONE CONNECTED ENVIRONMENT · INTELLIGENCE IN MOTION · WASHINGTON, D.C. · ", h - inset - 15, t, 11);
    },
  };
}

/* ───────────────────────── Scene 06 · Sovereign seal ───────────────────────── */

function guilloche(size, ratio, inner, outer, lobes, strands, colorA, colorB) {
  const c = layer(size * ratio, size * ratio);
  const g = c.getContext("2d");
  g.scale(ratio, ratio);
  g.translate(size / 2, size / 2);
  const grad = g.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  grad.addColorStop(0, colorA); grad.addColorStop(0.5, "rgba(250,236,200,.95)"); grad.addColorStop(1, colorB);
  g.strokeStyle = grad;
  g.lineWidth = Math.max(0.4, size / 1400);
  const mid = (inner + outer) / 2 * size / 2, amp = (outer - inner) / 2 * size / 2;
  for (let s = 0; s < strands; s++) {
    const phase = (s / strands) * TAU / lobes;
    g.globalAlpha = 0.5 + 0.4 * Math.sin(s);
    g.beginPath();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * TAU;
      const r = mid + amp * Math.sin(lobes * a + phase * lobes) * Math.cos((lobes / 3) * a - phase);
      i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.stroke();
  }
  g.globalAlpha = 0.8;
  g.lineWidth = Math.max(0.6, size / 900);
  g.beginPath(); g.arc(0, 0, (inner * size) / 2 - 1, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, (outer * size) / 2 + 1, 0, TAU); g.stroke();
  return c;
}
function textRing(size, ratio, radius, text, fontSize, color) {
  const c = layer(size * ratio, size * ratio);
  const g = c.getContext("2d");
  g.scale(ratio, ratio);
  g.translate(size / 2, size / 2);
  g.font = `400 ${fontSize}px ${FONT.mono}`;
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const chars = [...text];
  chars.forEach((ch, i) => {
    g.save();
    g.rotate((i / chars.length) * TAU);
    g.fillText(ch, 0, -radius);
    g.restore();
  });
  return c;
}

function sealScene(view) {
  const stars = makeStars(130, 47);
  const seal = image(ASSET.seal);
  const r = rng(59);
  const dust = Array.from({ length: 90 }, () => ({ a: r() * TAU, rad: 1.05 + r() * 1.1, v: (r() - 0.5) * 0.22, s: 0.4 + r() * 1.3, p: r() * TAU }));
  let layers = null, layerKey = "";
  return {
    ready: Promise.all([seal.promise, fontsReady()]),
    still: 4.2,
    draw(t) {
      const { ctx, w, h, ratio } = view;
      const wide = w / h > 1.35;
      backdrop(ctx, w, h, "gold");
      drawStars(ctx, w, h, stars, t, 0.65);
      const cx = w / 2, cy = h * (wide ? 0.5 : 0.48);
      // Compact: the text ring sits at 1.76 R, so keep it clear of the plate labels.
      const R = wide ? Math.min(h * 0.29, w * 0.16) : Math.min(w * 0.235, h * 0.21);
      const box = R * 3.7;
      const key = `${Math.round(R)}|${ratio}`;
      if (layerKey !== key) {
        layers = {
          a: guilloche(box, ratio, 0.6, 0.72, 18, 16, "rgba(236,206,150,.9)", "rgba(127,231,214,.9)"),
          b: guilloche(box, ratio, 0.76, 0.9, 30, 12, "rgba(127,231,214,.75)", "rgba(185,168,255,.75)"),
          text: textRing(box, ratio, box * 0.475, "ZEN AI CO · INTELLIGENCE INTO CAPABILITY · ARSENAL · BUILD · VERIFY · ADVANCE · THE ARSENAL COLLECTION · ", clamp(R * 0.052, 6.5, 10), "rgba(236,214,166,.85)"),
        };
        layerKey = key;
      }

      // Radiant spokes.
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.025);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU;
        const len = R * (i % 4 === 0 ? 2.9 : i % 2 ? 2.1 : 2.5) * (0.92 + 0.08 * Math.sin(t * 0.8 + i));
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
        g.addColorStop(0, "rgba(255,226,160,.16)"); g.addColorStop(1, "rgba(255,226,160,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.012) * len, Math.sin(a - 0.012) * len);
        ctx.lineTo(Math.cos(a + 0.012) * len, Math.sin(a + 0.012) * len);
        ctx.fill();
      }
      ctx.restore();

      const rotateLayer = (img, angle, alpha = 1) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.globalAlpha = alpha;
        ctx.drawImage(img, -box / 2, -box / 2, box, box);
        ctx.restore();
      };
      rotateLayer(layers.b, -t * 0.035, 0.75);
      rotateLayer(layers.a, t * 0.05, 0.95);
      rotateLayer(layers.text, t * 0.02, 0.9);

      // Seal plate.
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
      glow.addColorStop(0, "rgba(255,230,170,.28)"); glow.addColorStop(1, "rgba(255,230,170,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, TAU); ctx.fill();
      if (drawable(seal)) ctx.drawImage(seal.img, cx - R, cy - R, R * 2, R * 2);
      zenMedallion(view, cx, cy, R * 0.524, t, { ticks: true, sheen: 0 });

      // Holographic sweep across the plate.
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.985, 0, TAU); ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      const sweep = fract(t / 6.5);
      const bx = cx - R * 2.2 + sweep * R * 4.4;
      const band = ctx.createLinearGradient(bx - R * 0.5, cy - R, bx + R * 0.5, cy + R);
      band.addColorStop(0, "rgba(255,255,255,0)");
      band.addColorStop(0.35, "rgba(127,231,214,.12)");
      band.addColorStop(0.5, "rgba(255,250,235,.32)");
      band.addColorStop(0.65, "rgba(185,168,255,.12)");
      band.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = band;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      // Glints on the bezel and gold dust.
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + t * 0.12;
        const tw = Math.max(0, Math.sin(t * 1.3 + i * 2.1));
        sparkle(ctx, cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93, 2 + tw * 5, tw * 0.9, i % 2 === 0);
      }
      for (const d of dust) {
        const a = d.a + t * d.v;
        const x = cx + Math.cos(a) * d.rad * R * 1.35, y = cy + Math.sin(a) * d.rad * R * 0.95;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + d.p));
        ctx.fillStyle = `rgba(255,228,170,${alpha})`;
        ctx.fillRect(x, y, d.s, d.s);
      }
      ctx.restore();

      if (wide) {
        for (const [x0, x1] of [[0, w * 0.4], [w, w * 0.72]]) {
          const scrim = ctx.createLinearGradient(x0, 0, x1, 0);
          scrim.addColorStop(0, "rgba(3,10,18,.88)"); scrim.addColorStop(0.55, "rgba(3,10,18,.6)"); scrim.addColorStop(1, "rgba(3,10,18,0)");
          ctx.fillStyle = scrim;
          ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h);
        }
      }
      const inset = plateFrame(ctx, w, h, 6, wide ? "THE ARSENAL COLLECTION · SOVEREIGN SEAL" : "");
      if (wide) {
        const size = clamp(h * 0.075, 20, 48);
        const lx = Math.max(inset + 26, w * 0.06);
        eyebrow(ctx, lx, h * 0.36, "THE ARSENAL COLLECTION", clamp(w * 0.0085, 7, 9.5));
        headline(ctx, lx, h * 0.36 + size * 1.45, size, ["ZEN AI Co.", "sovereign seal."]);
        ctx.font = `400 ${clamp(w * 0.0085, 7, 9.5)}px ${FONT.mono}`;
        ctx.fillStyle = "rgba(196,214,214,.66)";
        ctx.textBaseline = "top";
        tracked(ctx, "INTELLIGENCE INTO CAPABILITY", lx, h * 0.36 + size * 2.75, 1.6);
        const rx = w - Math.max(inset + 26, w * 0.06);
        ctx.textBaseline = "middle";
        [["COLLECTION", "Arsenal"], ["EDITION", "MMXXVI"], ["ISSUER", "ZEN AI Co."], ["VERIFY", "zenai.world"]].forEach(([label, value], i) => {
          const y = h * 0.36 + i * clamp(h * 0.075, 20, 40);
          ctx.font = `400 ${clamp(w * 0.0075, 6.5, 8.5)}px ${FONT.mono}`;
          ctx.fillStyle = "rgba(160,190,190,.7)";
          tracked(ctx, label, rx, y, 1.6, "right");
          ctx.font = `500 ${clamp(w * 0.014, 12, 19)}px ${FONT.display}`;
          ctx.fillStyle = goldFill(ctx, rx - 120, y, rx, y + 20);
          ctx.textAlign = "right";
          ctx.fillText(value, rx, y + clamp(w * 0.012, 10, 16));
          ctx.textAlign = "left";
        });
      }
    },
  };
}

/* ───────────────────────── Engine ───────────────────────── */

const SCENES = { globe: globeScene, vault: vaultScene, network: fleetScene, usmap: reachScene, seal: sealScene };

/** Bounded backing store: sharp on every display, never an unbounded allocation. */
export function fitBackingStore(cssW, cssH, dpr, compact) {
  const density = Math.min(dpr || 1, compact ? 2 : 2.25);
  const pixels = Math.max(1, cssW * cssH * density * density);
  const ratio = density * Math.min(1, Math.sqrt((compact ? 900_000 : 2_400_000) / pixels));
  return { ratio, width: Math.max(1, Math.round(cssW * ratio)), height: Math.max(1, Math.round(cssH * ratio)) };
}

const views = new Set();
let frame = 0;
function loop(now) {
  frame = 0;
  let any = false;
  for (const view of views) if (view.running) { any = true; view.tick(now); }
  if (any && !document.hidden) frame = requestAnimationFrame(loop);
}
function wake() { if (!frame && !document.hidden) frame = requestAnimationFrame(loop); }
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });

export function mountScene(host, surface, { scene, onLive, onFail }) {
  const factory = SCENES[scene];
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const ctx = factory ? canvas.getContext("2d") : null;
  if (!ctx) { Promise.resolve().then(onFail); return { setActive() {}, destroy() {} }; }
  // The page disables synthetic italics; the editions' display italics need them.
  canvas.style.cssText = "display:block;width:100%;height:100%;font-synthesis:style weight";
  surface.appendChild(canvas);
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactQuery = window.matchMedia("(max-width: 820px), (pointer: coarse)");
  const view = { ctx, canvas, w: 0, h: 0, ratio: 1, clock: 0, active: false, running: false, live: false, destroyed: false, ready: false, last: 0, lastDraw: 0, compact: compactQuery.matches };
  const art = factory(view);
  view.clock = art.still ?? 4;
  const render = () => {
    if (view.destroyed || !view.w || !view.h) return;
    try {
      ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.lineCap = "butt"; ctx.lineJoin = "miter";
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.shadowBlur = 0; ctx.shadowColor = "rgba(0,0,0,0)";
      art.draw(view.clock);
      if (view.ready && !view.live) { view.live = true; onLive(); }
    } catch (error) {
      console.error("[zen-living]", error);
      view.running = false; views.delete(view);
      onFail();
    }
  };
  const resize = () => {
    if (view.destroyed) return;
    const box = surface.getBoundingClientRect();
    const w = Math.round(box.width), h = Math.round(box.height);
    if (!w || !h) return;
    view.compact = compactQuery.matches;
    const fit = fitBackingStore(w, h, window.devicePixelRatio || 1, view.compact);
    if (w === view.w && h === view.h && fit.width === canvas.width && fit.height === canvas.height) return;
    view.w = w; view.h = h; view.ratio = fit.ratio;
    canvas.width = fit.width; canvas.height = fit.height;
    art.resize?.();
    render();
  };
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  observer?.observe(surface);
  if (!observer) window.addEventListener("resize", resize);
  const sync = () => {
    const reduced = reducedQuery.matches;
    view.running = view.active && view.ready && !reduced && !view.destroyed;
    if (reduced) view.clock = art.still ?? 4;
    if (view.running) { views.add(view); view.last = 0; wake(); }
    else { views.delete(view); render(); }
  };
  view.tick = now => {
    const dt = view.last ? Math.min(now - view.last, 100) : 16;
    view.last = now;
    view.clock += dt / 1000;
    const interval = view.compact ? 1000 / 45 : 1000 / 62;
    if (now - view.lastDraw < interval - 1) return;
    view.lastDraw = now;
    render();
  };
  resize();
  Promise.resolve(art.ready).catch(() => undefined).then(() => {
    if (view.destroyed) return;
    view.ready = true;
    art.resize?.();
    resize();
    render();
    sync();
  });
  return {
    setActive(active) { view.active = active; sync(); },
    destroy() {
      view.destroyed = true; view.running = false; views.delete(view);
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", resize);
      canvas.width = 0; canvas.height = 0;
      canvas.remove();
    },
  };
}

if (typeof window !== "undefined") window.ZenArsenalLiving = { mountScene, fitBackingStore };
