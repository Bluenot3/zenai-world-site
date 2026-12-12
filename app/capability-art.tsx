import type { CSSProperties, ReactNode } from "react";

/*
 * ZEN living plates — resolution-independent, CSS-animated scenes.
 *
 * Every scene is pure SVG + CSS (transform, opacity and stroke-dash motion
 * only), so it renders identically on every browser and device, costs no
 * script, pauses with its section's motion scope when off screen, and falls
 * back to a complete, fully lit still under prefers-reduced-motion.
 * Animation classes live in living-art.css.
 */

export type CapabilityKind =
  | "build" | "transform" | "learn" | "partner"
  | "operations" | "method"
  | "pioneer" | "vanguard" | "home" | "trainer" | "institution";

/** The official ZEN mark as a vector outline, 100 units wide, centred on 0,0. */
const GLYPH = "M-42.1 -42.1L-42 -13.9L-31.5 -13.9L-23 -22.3L-23 -22.6L-34 -22.6L-34.3 -22.9L-34.4 -32.1L-34 -32.7L-3.9 -32.8L-3.6 -32.3L-42.2 6.6L-42.2 24.2L-34.5 16.6L-34.3 11.7L9.6 -32.5L10.2 -32.8L23.4 -32.8L23.8 -32.3L-50 41.7L-50 42.1L41.3 42L41.4 14.4L41.1 14.1L30.7 14.2L21.6 23.2L32.8 23.4L33.1 32.9L32.7 33.3L2.4 33.1L41.3 -6.2L41.3 -24L33.1 -15.9L33.1 -10.7L-10.4 33.2L-24.3 33.3L-24.5 32.9L50 -42Z";

const ICON = {
  doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  chat: "M4 5h16v11h-9l-5 4v-4H4zM8 9h8M8 12h5",
  form: "M5 4h14v16H5zM8 8h2v2H8zM12 9h4M8 13h2v2H8zM12 14h4",
  book: "M3 6q4.5-2 9 1 4.5-3 9-1v13q-4.5-2-9 1-4.5-3-9-1zM12 7v13",
  spark: "M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z",
  flow: "M6 4v16M6 8q0 4 6 4h6M15 9l3 3-3 3",
  spaces: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  cube: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  cloud: "M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6-1.2A4.2 4.2 0 0 0 7 18zM12 16v-6m-3 3 3-3 3 3",
  medal: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8M10 9l1.5 1.5L14.5 7.5",
  person: "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20q0-6 7-6t7 6",
  building: "M4 20h16M6 20V9l6-4 6 4v11M9 20v-5h6v5",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19q0-5 6-5t6 5M16 11a2.5 2.5 0 1 0 0-5M17 14q4 .5 4 5",
} as const;

type V = CSSProperties & Record<`--${string}`, string | number>;
const vars = (value: Record<string, string | number>) => value as V;

function Icon({ d, x, y, size = 16, stroke = "#ecd29a", opacity = 1 }: { d: string; x: number; y: number; size?: number; stroke?: string; opacity?: number }) {
  return <path d={d} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} stroke={stroke} strokeOpacity={opacity} strokeWidth="1.15" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

/** Enamel dial with gold bezel, a travelling bezel glint and the ZEN mark. */
function Medallion({ p, x, y, r, glow = true }: { p: string; x: number; y: number; r: number; glow?: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {glow && <circle r={r * 2.1} fill={`url(#${p}-glow)`} className="la-breathe" />}
    <circle r={r} fill={`url(#${p}-enamel)`} />
    <circle r={r - 1.1} stroke={`url(#${p}-gold)`} strokeWidth="2.2" fill="none" />
    <circle r={r * .83} stroke="#ecd29a" strokeOpacity=".32" strokeWidth=".6" fill="none" />
    <path d={GLYPH} transform={`scale(${(r * 1.04) / 100})`} fill={`url(#${p}-gold)`} />
    <circle r={r - 1.1} stroke="#fff9e6" strokeWidth="2.2" fill="none" strokeDasharray={`${r * .55} ${r * 7}`} strokeLinecap="round" className="la-spin" style={vars({ "--dur": "7s" })} />
  </g>;
}

/** A path with a resting stroke and a bright travelling signal. */
function Flow({ d, p, delay = 0, dur = 4, length = 7, width = 1.9, base = .32, color }: { d: string; p: string; delay?: number; dur?: number; length?: number; width?: number; base?: number; color?: string }) {
  return <g>
    <path d={d} stroke={`url(#${p}-ink)`} strokeOpacity={base} strokeWidth="1" fill="none" />
    <path d={d} pathLength={100} stroke={color ?? `url(#${p}-ink)`} strokeWidth={width} strokeLinecap="round" fill="none" className="la-flow" style={vars({ "--l": length, "--dur": `${dur}s`, "--delay": `${-delay}s` })} />
  </g>;
}

function Frame({ p, w, h, children, label }: { p: string; w: number; h: number; children: ReactNode; label?: string }) {
  return <>
    <rect width={w} height={h} fill={`url(#${p}-grid)`} />
    <rect width={w} height={h} fill={`url(#${p}-vignette)`} />
    <path d={`M14 26V12h14M${w - 28} 12h14v14M14 ${h - 26}v14h14M${w - 28} ${h - 12}h14v-14`} stroke="#ecd29a" strokeOpacity=".55" strokeWidth=".9" fill="none" />
    {label && <text x={w - 30} y="22" textAnchor="end" className="la-label la-label--gold">{label}</text>}
    {children}
  </>;
}

function Stars({ points }: { points: ReadonlyArray<readonly [number, number, number?]> }) {
  return <g>{points.map(([x, y, s = 1], i) => <circle key={i} cx={x} cy={y} r={.9 * s} fill="#e6f6ff" className="la-twinkle" style={vars({ "--delay": `${-((i * 0.83) % 4)}s`, "--dur": `${3 + (i % 3)}s` })} />)}</g>;
}

/* ───────────────── Scenes ───────────────── */

function Operations({ p }: { p: string }) {
  const sources = [[54, ICON.doc], [104, ICON.chat], [154, ICON.form]] as const;
  const modules = [[148, 62, ICON.book], [252, 62, ICON.spark], [148, 162, ICON.flow], [252, 162, ICON.spaces]] as const;
  const stages = ["INTAKE", "AGENT", "REVIEW", "DELIVERED"];
  return <Frame p={p} w={400} h={250} label="CONCEPTUAL">
    {sources.map(([y, icon], i) => <g key={y}>
      <Flow p={p} d={`M88 ${y}C128 ${y} 132 112 166 112`} delay={i * 1.3} dur={3.9} />
      <rect x="24" y={y - 17} width="64" height="34" rx="7" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} strokeOpacity=".75" />
      <Icon d={icon} x={42} y={y} size={15} />
      <path d={`M55 ${y - 4}h22M55 ${y + 3}h14`} stroke="#cfe3d6" strokeOpacity=".45" />
      <circle cx="88" cy={y} r="2.2" fill="#7fe7d6" className="la-blink" style={vars({ "--delay": `${-i * .7}s` })} />
    </g>)}
    <ellipse cx="200" cy="112" rx="66" ry="66" stroke={`url(#${p}-ink)`} strokeOpacity=".35" strokeDasharray="2 5" fill="none" className="la-spin" style={vars({ "--dur": "60s" })} />
    <circle cx="200" cy="112" r="47" stroke="#7fe7d6" strokeOpacity=".16" fill="none" />
    {modules.map(([x, y, icon], i) => <g key={`${x}${y}`}>
      <path d={`M200 112L${x} ${y}`} stroke={`url(#${p}-ink)`} strokeOpacity=".22" />
      <circle cx={x} cy={y} r="22" fill="#7fe7d6" fillOpacity=".09" className="la-ping" style={vars({ "--delay": `${-(3 - i) * 1.1}s`, "--dur": "4.4s" })} />
      <circle cx={x} cy={y} r="13.5" fill="#0a222c" stroke={`url(#${p}-gold)`} strokeOpacity=".85" />
      <Icon d={icon} x={x} y={y} size={13} />
    </g>)}
    <Medallion p={p} x={200} y={112} r={30} />
    <Flow p={p} d="M232 112C262 112 268 112 300 112" dur={2.6} length={10} width={2.2} />
    <g>
      <rect x="300" y="54" width="80" height="116" rx="9" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} strokeOpacity=".85" />
      <path d="M300 74h80" stroke={`url(#${p}-ink)`} strokeOpacity=".5" />
      <circle cx="311" cy="64" r="2" fill="#ecd29a" /><circle cx="318" cy="64" r="2" fill="#7fe7d6" fillOpacity=".7" />
      {[[86, 54], [97, 46], [108, 58], [119, 38]].map(([y, w], i) => <rect key={y} x="312" y={y} width={w} height="3.2" rx="1.6" fill="#d8ecdf" fillOpacity=".55" className="la-type" style={vars({ "--delay": `${i * .35}s` })} />)}
      <circle cx="340" cy="148" r="12" fill="#0d3a3a" stroke="#7fe7d6" strokeOpacity=".8" className="la-pop" />
      <path d="M334 148l4.2 4 8-8.4" pathLength={100} stroke="#bdf5ea" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="la-check" />
    </g>
    <g>
      <path d="M58 214H342" stroke={`url(#${p}-ink)`} strokeOpacity=".3" />
      <path d="M58 214H342" pathLength={100} stroke={`url(#${p}-rail)`} strokeWidth="2" className="la-progress" />
      {stages.map((stage, i) => <g key={stage} className={`la-s${i}`}>
        <circle cx={58 + i * 94.7} cy="214" r="5.5" fill="#0a222c" stroke="#ecd29a" />
        <circle cx={58 + i * 94.7} cy="214" r="2.2" fill="#ecd29a" />
        <text x={58 + i * 94.7} y="235" textAnchor="middle" className="la-label">{stage}</text>
      </g>)}
    </g>
  </Frame>;
}

function Method({ p }: { p: string }) {
  const stations = [[ICON.book, "01"], [ICON.cube, "02"], [ICON.cloud, "03"], [ICON.medal, "04"]] as const;
  return <Frame p={p} w={440} h={200}>
    <Stars points={[[40, 40], [92, 26, 1.3], [180, 34], [262, 22, 1.2], [338, 36], [404, 28, 1.4], [420, 70]]} />
    {[0, 1, 2].map(i => <Flow key={i} p={p} d={`M${76 + i * 96} 76Q${124 + i * 96} 40 ${172 + i * 96} 76`} delay={i * .9} dur={3} length={9} base={.22} />)}
    <path d="M76 100H364" stroke={`url(#${p}-ink)`} strokeOpacity=".3" strokeWidth="1.2" />
    <path d="M76 100H364" pathLength={100} stroke={`url(#${p}-rail)`} strokeWidth="2.4" className="la-progress" />
    {stations.map(([icon, number], i) => {
      const x = 76 + i * 96;
      return <g key={number}>
        <circle cx={x} cy="100" r="34" fill={`url(#${p}-glow)`} className={`la-s${i}`} />
        <circle cx={x} cy="100" r="24" fill="#08202a" stroke={`url(#${p}-ink)`} strokeOpacity=".6" />
        <circle cx={x} cy="100" r="24" stroke={`url(#${p}-gold)`} strokeWidth="2" fill="none" className={`la-s${i}`} />
        <g className={`la-s${i}`}><Icon d={icon} x={x} y={100} size={20} /></g>
        <text x={x} y="146" textAnchor="middle" className="la-label la-label--gold">{number}</text>
      </g>;
    })}
    <circle cx="364" cy="100" r="24" stroke="#ecd29a" strokeWidth="1.2" fill="none" className="la-burst" />
    <path d="M60 172H380" stroke={`url(#${p}-ink)`} strokeOpacity=".18" strokeDasharray="1 4" />
  </Frame>;
}

function Pioneer({ p }: { p: string }) {
  const nodes = [[70, 156, "LEARN"], [160, 128, "BUILD"], [250, 98, "DEPLOY"], [330, 70, "PROVE"]] as const;
  const trail = "M30 170Q50 163 70 156Q115 142 160 128Q205 114 250 98Q290 84 330 70Q346 64 358 62";
  return <Frame p={p} w={440} h={200}>
    <Stars points={[[46, 34], [104, 58, 1.3], [150, 30], [214, 46, 1.2], [276, 24], [52, 96], [196, 70], [420, 120], [410, 168]]} />
    <path d="M14 196Q220 128 426 196" stroke={`url(#${p}-ink)`} strokeOpacity=".22" fill="none" />
    <path d={trail} stroke="#7fe7d6" strokeOpacity=".08" strokeWidth="9" fill="none" strokeLinecap="round" />
    <Flow p={p} d={trail} dur={4.5} length={16} width={2.6} base={.45} color={`url(#${p}-gold)`} />
    {nodes.map(([x, y, label], i) => <g key={label}>
      <circle cx={x} cy={y} r="17" fill={`url(#${p}-glow)`} className={`la-s${i}`} />
      <circle cx={x} cy={y} r="8.5" fill="#0a222c" stroke={`url(#${p}-ink)`} strokeOpacity=".8" />
      <circle cx={x} cy={y} r="3.2" fill="#ecd29a" className={`la-s${i}`} />
      <text x={x} y={y + 24} textAnchor="middle" className="la-label">{label}</text>
    </g>)}
    <g transform="translate(380 56)">
      <g className="la-spin" style={vars({ "--dur": "36s" })}>{Array.from({ length: 16 }, (_, i) => <path key={i} d={i % 2 ? "M0 -28V-34" : "M0 -28V-39"} transform={`rotate(${i * 22.5})`} stroke="#ecd29a" strokeOpacity={i % 2 ? .3 : .7} strokeWidth="1" />)}</g>
      <circle r="22" stroke="#ecd29a" fill="none" className="la-ring" />
    </g>
    <Medallion p={p} x={380} y={56} r={20} />
  </Frame>;
}

function Vanguard({ p }: { p: string }) {
  // A launch runway in one-point perspective: everything converges on the frontier prism.
  const vx = 352, vy = 98;
  const toward = (sx: number, sy: number, t: number) => [sx + (vx - sx) * t, sy + (vy - sy) * t] as const;
  const lane = (t: number) => toward(40, 188, t);
  const stops = [{ t: .2, label: "SKILLS" }, { t: .45, label: "TOOLS" }, { t: .66, label: "WORK" }];
  const streaks: ReadonlyArray<readonly [number, number, number]> = [[20, 196, 0], [20, 168, .7], [20, 144, 1.5], [96, 200, 1.1], [190, 200, .4], [20, 34, 1.9], [20, 66, .9]];
  return <Frame p={p} w={440} h={200}>
    <defs>
      <linearGradient id={`${p}-flare`} x1="236" x2="440" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#fff4d6" stopOpacity="0" /><stop offset=".57" stopColor="#fff4d6" stopOpacity=".95" /><stop offset="1" stopColor="#fff4d6" stopOpacity="0" /></linearGradient>
      <linearGradient id={`${p}-flare-v`} x1="0" x2="0" y1="34" y2="162" gradientUnits="userSpaceOnUse"><stop stopColor="#fff4d6" stopOpacity="0" /><stop offset=".5" stopColor="#fff4d6" stopOpacity=".8" /><stop offset="1" stopColor="#fff4d6" stopOpacity="0" /></linearGradient>
    </defs>
    <Stars points={[[48, 28], [96, 52, 1.3], [150, 22], [204, 44], [262, 30, 1.2], [300, 58], [410, 36, 1.3], [424, 70]]} />
    <ellipse cx={vx} cy={vy} rx="150" ry="30" fill={`url(#${p}-warm)`} />
    <path d={`M14 ${vy}H426`} stroke={`url(#${p}-ink)`} strokeOpacity=".35" strokeWidth=".8" />
    {[-180, -70, 40, 150, 260, 370, 480, 590, 700].map((bx) => <path key={bx} d={`M${vx} ${vy}L${bx} 200`} stroke={`url(#${p}-ink)`} strokeOpacity=".13" strokeWidth=".7" />)}
    {[108, 120, 136, 158, 188].map((y, i) => <path key={y} d={`M14 ${y}H426`} stroke="#b2d2c3" strokeOpacity={.05 + i * .035} strokeWidth=".7" />)}
    {streaks.map(([sx, sy, d], i) => {
      const [ex, ey] = toward(sx, sy, .9);
      return <Flow key={i} p={p} d={`M${sx} ${sy}L${ex.toFixed(1)} ${ey.toFixed(1)}`} delay={d} dur={2.4 + (i % 3) * .45} length={11} base={.1} width={1.3} />;
    })}
    <path d={`M${lane(0).join(" ")}L${lane(.9).join(" ")}`} stroke="#ecd29a" strokeOpacity=".18" strokeWidth="1.2" />
    <path d={`M${lane(0).join(" ")}L${lane(.9).join(" ")}`} pathLength={100} stroke={`url(#${p}-gold)`} strokeWidth="1.8" strokeLinecap="round" className="la-progress" />
    {stops.map(({ t, label }, i) => {
      const [x, y] = lane(t);
      return <g key={label} className={`la-s${i}`}>
        <path d={`M${x} ${y - 4.5}L${x + 4.5} ${y}L${x} ${y + 4.5}L${x - 4.5} ${y}Z`} fill={`url(#${p}-gold)`} />
        <text x={x + 6} y={y + 15} textAnchor="middle" className="la-label la-label--gold">{label}</text>
      </g>;
    })}
    {[.3, .48, .62].map((t, i) => {
      const [x, y0] = lane(t);
      const k = 1 - t * .7, y = y0 - 34 * k;
      return <g key={t} className={`la-advance la-advance--${i}`}>
        <path d={`M${x - 16 * k} ${y - 20 * k}L${x} ${y}L${x - 16 * k} ${y + 20 * k}`} stroke={`url(#${p}-ink)`} strokeWidth={1.2 + k} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={`M${x - 25 * k} ${y - 14 * k}L${x - 12 * k} ${y}L${x - 25 * k} ${y + 14 * k}`} stroke="#ecd29a" strokeOpacity=".35" fill="none" />
      </g>;
    })}
    <circle cx={vx} cy={vy} r="54" fill={`url(#${p}-glow)`} className="la-breathe" />
    <path d={`M236 ${vy}H440`} stroke={`url(#${p}-flare)`} strokeWidth="1.1" className="la-breathe" style={vars({ "--dur": "4s" })} />
    <path d={`M${vx} 34V162`} stroke={`url(#${p}-flare-v)`} strokeWidth=".8" />
    <g className="la-float">
      <path d={`M${vx} 56L${vx + 26} ${vy}L${vx} 140L${vx - 26} ${vy}Z`} fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.5" />
      <path d={`M${vx} 56L${vx - 8} ${vy}L${vx} 140M${vx} 56L${vx + 12} ${vy}L${vx} 140M${vx - 26} ${vy}H${vx + 26}`} stroke="#fff1cf" strokeOpacity=".32" strokeWidth=".7" fill="none" />
      <path d={`M${vx} 56L${vx + 26} ${vy}L${vx + 12} ${vy}Z`} fill="#fff6dc" fillOpacity=".2" />
      <path d={`M${vx} 140L${vx - 26} ${vy}L${vx - 8} ${vy}Z`} fill="#06141c" fillOpacity=".35" />
      <path d={GLYPH} transform={`translate(${vx} ${vy + 16}) scale(.13)`} fill={`url(#${p}-gold)`} />
    </g>
    <g transform={`translate(${vx} 56)`} className="la-twinkle" style={vars({ "--dur": "2.6s" })}><path d="M0 -9Q0 0 9 0Q0 0 0 9Q0 0 -9 0Q0 0 0 -9Z" fill="#fff8e2" /></g>
  </Frame>;
}
function Home({ p }: { p: string }) {
  return <Frame p={p} w={440} h={200}>
    <Stars points={[[40, 36], [86, 22, 1.2], [128, 44], [312, 30], [356, 58, 1.2], [418, 96], [30, 110]]} />
    <path d="M392 30a16 16 0 1 0 14 24 13 13 0 1 1-14-24Z" fill="#f6e6b8" fillOpacity=".85" className="la-breathe" />
    <path d="M48 172H392" stroke={`url(#${p}-ink)`} strokeOpacity=".5" />
    {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${56 + i * 15} 172l${i % 2 ? 2 : -2} -5`} stroke="#9ae3d4" strokeOpacity=".3" />)}
    <circle cx="222" cy="120" r="90" fill={`url(#${p}-warm)`} className="la-breathe" style={vars({ "--dur": "6s" })} />
    <path d="M154 90L222 38L290 90" stroke={`url(#${p}-gold)`} strokeWidth="1.6" fill="none" strokeLinejoin="round" />
    <path d="M258 64V44h12v29" stroke={`url(#${p}-ink)`} fill="none" />
    <rect x="166" y="88" width="112" height="84" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} strokeOpacity=".9" />
    {[[180, 102], [236, 102]].map(([x, y], i) => <g key={x}>
      <rect x={x} y={y} width="28" height="24" fill="#ffd98a" className="la-window" style={vars({ "--delay": `${-i * 2.3}s` })} />
      <path d={`M${x} ${y}h28v24h-28zM${x + 14} ${y}v24M${x} ${y + 12}h28`} stroke="#ecd29a" strokeOpacity=".85" fill="none" />
    </g>)}
    <path d="M211 172V148a11 11 0 0 1 22 0V172" fill="#ffd98a" fillOpacity=".18" stroke="#ecd29a" strokeOpacity=".8" />
    {[0, 1, 2, 3].map(i => <circle key={i} cx={264 + (i % 2) * 4} cy="40" r={1.4 + (i % 2) * .5} fill="#ffe7a8" className="la-rise" style={vars({ "--delay": `${-i * 1.1}s` })} />)}
    <g>
      <path d="M62 166q18-8 36-2 18-6 36 2v-26q-18-8-36-2-18-6-36 2z" fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.1" />
      <path d="M98 138v28M70 146q12-4 22 0M70 153q12-4 22 0M104 146q12-4 22 0M104 153q12-4 22 0" stroke="#ecd29a" strokeOpacity=".55" />
      {[0, 1, 2].map(i => <circle key={i} cx={92 + i * 6} cy="134" r="1.3" fill="#bff5ea" className="la-rise" style={vars({ "--delay": `${-i * 1.4}s`, "--dur": "4.2s" })} />)}
    </g>
    <g>
      <path d="M352 172V130" stroke={`url(#${p}-ink)`} strokeWidth="1.6" />
      {[["M352 150L334 132", 0], ["M352 140L370 120", 1], ["M352 130L340 108", 2], ["M352 130L364 104", 3], ["M334 132L324 116", 4], ["M370 120L384 110", 5]].map(([d, i]) => <path key={d as string} d={d as string} pathLength={100} stroke={`url(#${p}-ink)`} strokeWidth="1.3" className="la-grow" style={vars({ "--delay": `${(i as number) * .25}s` })} />)}
      {[[334, 132], [370, 120], [340, 108], [364, 104], [324, 116], [384, 110]].map(([x, y], i) => <circle key={x + y} cx={x} cy={y} r="3" fill="#ecd29a" className="la-bud" style={vars({ "--delay": `${i * .25}s` })} />)}
    </g>
    <path d="M134 168Q170 176 211 170" stroke="#ffd98a" strokeOpacity=".5" strokeDasharray="1.5 4" fill="none" />
  </Frame>;
}

function Trainer({ p }: { p: string }) {
  const cx = 220, cy = 100;
  const tier1 = [0, 1, 2].map(i => { const a = (-90 + i * 120) * Math.PI / 180; return [cx + Math.cos(a) * 74, cy + Math.sin(a) * 50] as const; });
  const tier2 = Array.from({ length: 9 }, (_, i) => { const a = (-130 + i * 40) * Math.PI / 180; return [cx + Math.cos(a) * 170, cy + Math.sin(a) * 70] as const; });
  const parent = (i: number) => { const a = -130 + i * 40; const d = [-90, 30, 150].map(b => Math.abs(((a - b + 540) % 360) - 180)); return d.indexOf(Math.min(...d)); };
  return <Frame p={p} w={440} h={200}>
    {[0, 1, 2].map(i => <ellipse key={i} cx={cx} cy={cy} rx="60" ry="40" stroke="#7fe7d6" fill="none" className="la-ripple" style={vars({ "--delay": `${-i * 1.6}s` })} />)}
    <ellipse cx={cx} cy={cy} rx="170" ry="70" stroke={`url(#${p}-ink)`} strokeOpacity=".16" strokeDasharray="2 6" fill="none" />
    <ellipse cx={cx} cy={cy} rx="74" ry="50" stroke={`url(#${p}-ink)`} strokeOpacity=".2" fill="none" />
    {tier2.map(([x, y], i) => { const [px, py] = tier1[parent(i)]; return <Flow key={i} p={p} d={`M${px.toFixed(1)} ${py.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`} delay={-1.2 - (i % 3) * .2} dur={4.8} length={14} base={.22} width={1.5} />; })}
    {tier1.map(([x, y], i) => <Flow key={i} p={p} d={`M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`} dur={4.8} length={16} base={.35} color={`url(#${p}-gold)`} />)}
    {tier2.map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="10" fill={`url(#${p}-glow)`} className="la-cascade" style={vars({ "--delay": `${-(4.8 - 1.9) + (i % 3) * .15}s` })} />
      <circle cx={x} cy={y} r="5.5" fill="#0a222c" stroke="#9ae3d4" strokeOpacity=".7" />
      <circle cx={x} cy={y} r="2" fill="#cfefe6" />
    </g>)}
    {tier1.map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="12" fill="#0a222c" stroke={`url(#${p}-gold)`} />
      <Icon d={ICON.person} x={x} y={y} size={13} />
    </g>)}
    <Medallion p={p} x={cx} y={cy} r={19} />
  </Frame>;
}

function Institution({ p }: { p: string }) {
  const columns = Array.from({ length: 6 }, (_, i) => 74 + i * 28.4);
  return <Frame p={p} w={440} h={200}>
    <path d="M40 178H420" stroke={`url(#${p}-ink)`} strokeOpacity=".4" />
    <path d="M58 74L145 32L232 74Z" fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M58 74H232V84H58Z" fill="#ecd29a" fillOpacity=".08" stroke={`url(#${p}-ink)`} strokeOpacity=".8" />
    <path d={GLYPH} transform="translate(145 58) scale(.17)" fill={`url(#${p}-gold)`} />
    {columns.map((x, i) => <g key={x}>
      <rect x={x - 6} y="88" width="12" height="66" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} strokeOpacity=".75" />
      <path d={`M${x - 2} 92V150M${x + 2} 92V150`} stroke="#cfe3d6" strokeOpacity=".22" />
      <rect x={x - 6} y="88" width="12" height="66" fill="#ffe3a0" className="la-column" style={vars({ "--delay": `${i * .22}s` })} />
    </g>)}
    {[0, 1, 2].map(i => <rect key={i} x={62 - i * 6} y={156 + i * 7} width={166 + i * 12} height="7" fill="#0b2530" stroke={`url(#${p}-ink)`} strokeOpacity=".55" />)}
    <Flow p={p} d="M232 128C258 128 252 100 270 100" dur={3.4} length={14} base={.3} />
    <g>{Array.from({ length: 35 }, (_, i) => {
      const col = i % 7, row = Math.floor(i / 7);
      return <circle key={i} cx={282 + col * 20} cy={56 + row * 22} r="3" fill="#d6f1e8" className="la-cohort" style={vars({ "--delay": `${(col + row) * .16}s` })} />;
    })}</g>
    <rect x="270" y="40" width="144" height="120" rx="8" stroke={`url(#${p}-ink)`} strokeOpacity=".3" fill="none" />
    <text x="342" y="174" textAnchor="middle" className="la-label">COHORT</text>
  </Frame>;
}

function Build({ p }: { p: string }) {
  const block = (y: number) => `M220 ${y - 19}L254 ${y}L220 ${y + 19}L186 ${y}Z`;
  const left = (y: number) => `M186 ${y}L220 ${y + 19}V${y + 49}L186 ${y + 30}Z`;
  const right = (y: number) => `M254 ${y}L220 ${y + 19}V${y + 49}L254 ${y + 30}Z`;
  return <Frame p={p} w={440} h={200}>
    <path d="M220 160L330 182M220 160L110 182" stroke={`url(#${p}-ink)`} strokeOpacity=".2" />
    <path d="M220 146L300 176L220 206L140 176Z" fill="#7fe7d6" fillOpacity=".05" stroke={`url(#${p}-ink)`} strokeOpacity=".35" strokeDasharray="3 4" />
    {[128, 98, 68].map((y, k) => <g key={y} className={`la-drop la-drop--${k}`}>
      <path d={left(y)} fill="#123b45" fillOpacity=".85" stroke={`url(#${p}-ink)`} strokeOpacity=".9" />
      <path d={right(y)} fill="#0b2731" fillOpacity=".9" stroke={`url(#${p}-ink)`} strokeOpacity=".9" />
      <path d={block(y)} fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.2" />
      {k === 2 && <path d={GLYPH} transform={`translate(220 ${y}) scale(.3 .17)`} fill={`url(#${p}-gold)`} />}
    </g>)}
    <g className="la-scan"><path d="M180 164L220 186L260 164L220 142Z" stroke="#7fe7d6" strokeWidth="1.2" fill="#7fe7d6" fillOpacity=".08" /></g>
    <path d="M150 50V176M146 50h8M146 176h8" stroke="#ecd29a" strokeOpacity=".45" />
    <text x="140" y="116" textAnchor="end" className="la-label">BUILD</text>
    <Flow p={p} d="M40 64H112Q132 64 150 80" dur={3.2} length={12} base={.3} />
    <Flow p={p} d="M400 136H330Q306 136 290 120" delay={1.4} dur={3.2} length={12} base={.3} />
    <rect x="22" y="54" width="20" height="20" rx="4" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} />
    <rect x="398" y="126" width="20" height="20" rx="4" fill={`url(#${p}-glass)`} stroke={`url(#${p}-ink)`} />
    <g transform="translate(220 49)" className="la-twinkle" style={vars({ "--dur": "3s" })}><path d="M0 -8Q0 0 8 0Q0 0 0 8Q0 0 -8 0Q0 0 0 -8Z" fill="#fff8e2" /></g>
  </Frame>;
}

function Transform({ p }: { p: string }) {
  const tangle = "M30 70L74 128L58 58L112 140L96 82L150 120L128 62L186 100";
  return <Frame p={p} w={440} h={200}>
    {[[30, 70], [74, 128], [58, 58], [112, 140], [96, 82], [150, 120], [128, 62]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill="#0a222c" stroke="#cfe3d6" strokeOpacity=".45" className="la-jitter" style={vars({ "--delay": `${-i * .6}s` })} />)}
    <path d={tangle} stroke="#cfe3d6" strokeOpacity=".16" fill="none" />
    <path d={tangle} pathLength={100} stroke="#e7d7a8" strokeWidth="1.5" fill="none" className="la-flow" style={vars({ "--l": 8, "--dur": "5s" })} />
    <rect x="196" y="34" width="40" height="132" rx="20" fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.3" />
    <path d="M206 44V156M226 44V156" stroke="#fff1cf" strokeOpacity=".14" />
    <g className="la-lens"><rect x="198" y="40" width="36" height="16" rx="8" fill="#bff5ea" fillOpacity=".35" /></g>
    {[70, 100, 130].map((y, i) => <g key={y}>
      <Flow p={p} d={`M236 ${y}H384`} delay={i * .7} dur={2.4} length={12} base={.38} width={2} />
      <path d={`M384 ${y - 4}l6 4-6 4`} stroke="#ecd29a" strokeOpacity=".6" fill="none" />
    </g>)}
    <circle cx="410" cy="100" r="15" fill="#0d3a3a" stroke="#7fe7d6" strokeOpacity=".8" />
    <path d="M403.5 100l4.5 4.5 8.5-9" pathLength={100} stroke="#bdf5ea" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="la-check" />
    <text x="96" y="176" textAnchor="middle" className="la-label">BEFORE</text>
    <text x="314" y="176" textAnchor="middle" className="la-label la-label--gold">STREAMLINED</text>
  </Frame>;
}

function Learn({ p }: { p: string }) {
  const nodes = [[220, 40], [170, 62], [270, 62], [128, 92], [198, 88], [244, 90], [312, 92], [160, 118], [282, 118]] as const;
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [4, 7], [5, 8], [6, 8], [4, 5]] as const;
  return <Frame p={p} w={440} h={200}>
    <Stars points={[[48, 40], [92, 30, 1.2], [380, 34], [404, 70, 1.2], [56, 100]]} />
    {edges.map(([a, b], i) => <Flow key={i} p={p} d={`M${nodes[a][0]} ${nodes[a][1]}L${nodes[b][0]} ${nodes[b][1]}`} delay={(edges.length - i) * .3} dur={4} length={18} base={.3} width={1.4} />)}
    {nodes.map(([x, y], i) => <g key={i}>
      <circle cx={x} cy={y} r="9" fill={`url(#${p}-glow)`} className="la-cascade" style={vars({ "--delay": `${-(nodes.length - i) * .28}s` })} />
      <circle cx={x} cy={y} r={i === 0 ? 4.5 : 3} fill={i === 0 ? "#ecd29a" : "#d6f1e8"} />
    </g>)}
    {[0, 1, 2, 3, 4].map(i => <circle key={i} cx={212 + i * 4} cy="138" r="1.3" fill="#bff5ea" className="la-rise" style={vars({ "--delay": `${-i * .9}s`, "--dur": "4s" })} />)}
    <path d="M70 162q75-24 150 0 75-24 150 0v16q-75-20-150 0-75-20-150 0z" fill={`url(#${p}-glass)`} stroke={`url(#${p}-gold)`} strokeWidth="1.2" />
    <path d="M70 162v-20q75-26 150 2 75-28 150-2v20" stroke={`url(#${p}-ink)`} strokeOpacity=".8" fill="none" />
    <path d="M220 144v34" stroke="#ecd29a" strokeOpacity=".7" />
    {[0, 1, 2].map(i => <path key={i} d={`M92 ${150 + i * 7}q55-14 112 2`} stroke="#cfe3d6" strokeOpacity=".25" fill="none" />)}
    <g className="la-page"><path d="M220 144q38-14 75-8 38 4 75-6v14q-37 10-75 6-38-6-75 8z" fill="#e6f6ee" fillOpacity=".12" stroke="#ecd29a" strokeOpacity=".6" /></g>
  </Frame>;
}

function Partner({ p }: { p: string }) {
  return <Frame p={p} w={440} h={200}>
    {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M24 ${56 + i * 22}C120 ${-4 + i * 22} 170 ${196 - i * 14} 220 ${106 - i * 2}S320 ${-4 + i * 22} 416 ${76 + i * 22}`} stroke={`url(#${p}-ink)`} strokeOpacity={.06 + i * .04} fill="none" />)}
    <path d="M220 52A62 62 0 0 1 220 148A62 62 0 0 1 220 52Z" fill="#7fe7d6" fillOpacity=".08" className="la-breathe" />
    <circle cx="178" cy="100" r="62" stroke={`url(#${p}-ink)`} strokeOpacity=".55" fill="none" />
    <circle cx="262" cy="100" r="62" stroke={`url(#${p}-ink)`} strokeOpacity=".55" fill="none" />
    <path d="M178 38a62 62 0 1 1 0 124a62 62 0 1 1 0-124" pathLength={100} stroke={`url(#${p}-gold)`} strokeWidth="2" fill="none" className="la-flow" style={vars({ "--l": 14, "--dur": "6s" })} />
    <path d="M262 162a62 62 0 1 1 0-124a62 62 0 1 1 0 124" pathLength={100} stroke="#7fe7d6" strokeWidth="2" fill="none" className="la-flow" style={vars({ "--l": 14, "--dur": "6s", "--delay": "-3s" })} />
    <circle cx="178" cy="100" r="74" stroke="#ecd29a" strokeOpacity=".2" strokeDasharray="1 6" fill="none" className="la-spin" style={vars({ "--dur": "70s" })} />
    <circle cx="262" cy="100" r="74" stroke="#7fe7d6" strokeOpacity=".2" strokeDasharray="1 6" fill="none" className="la-spin la-spin--rev" style={vars({ "--dur": "70s" })} />
    <Flow p={p} d="M146 100H198" dur={2.8} length={22} base={.2} />
    <Flow p={p} d="M294 100H242" dur={2.8} delay={1.4} length={22} base={.2} />
    <circle cx="146" cy="100" r="15" fill="#0a222c" stroke={`url(#${p}-ink)`} />
    <Icon d={ICON.building} x={146} y={100} size={15} />
    <circle cx="294" cy="100" r="15" fill="#0a222c" stroke={`url(#${p}-ink)`} />
    <Icon d={ICON.people} x={294} y={100} size={15} />
    <Medallion p={p} x={220} y={100} r={21} />
  </Frame>;
}

const SCENES: Record<CapabilityKind, { w: number; h: number; Scene: (props: { p: string }) => ReactNode }> = {
  operations: { w: 400, h: 250, Scene: Operations },
  method: { w: 440, h: 200, Scene: Method },
  pioneer: { w: 440, h: 200, Scene: Pioneer },
  vanguard: { w: 440, h: 200, Scene: Vanguard },
  home: { w: 440, h: 200, Scene: Home },
  trainer: { w: 440, h: 200, Scene: Trainer },
  institution: { w: 440, h: 200, Scene: Institution },
  build: { w: 440, h: 200, Scene: Build },
  transform: { w: 440, h: 200, Scene: Transform },
  learn: { w: 440, h: 200, Scene: Learn },
  partner: { w: 440, h: 200, Scene: Partner },
};

/** The ZEN mark struck in gold on an enamel tile, crisp at any size. */
export function ZenMark({ id, className }: { id: string; className?: string }) {
  const p = id.replace(/[^a-zA-Z0-9-]/g, "");
  return <svg className={className} viewBox="-60 -60 120 120" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={`${p}-tile`} cx=".3" cy=".25" r=".95"><stop stopColor="#2a5a74" /><stop offset=".55" stopColor="#0e2537" /><stop offset="1" stopColor="#040b15" /></radialGradient>
      <linearGradient id={`${p}-foil`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff4d6" /><stop offset=".3" stopColor="#e3bd78" /><stop offset=".55" stopColor="#fff0c6" /><stop offset=".8" stopColor="#c2934d" /><stop offset="1" stopColor="#f2d9a0" /></linearGradient>
    </defs>
    <rect x="-58" y="-58" width="116" height="116" rx="26" fill={`url(#${p}-tile)`} stroke={`url(#${p}-foil)`} strokeWidth="2.5" />
    <rect x="-51" y="-51" width="102" height="102" rx="20" fill="none" stroke="#ecd29a" strokeOpacity=".28" />
    <path d={GLYPH} transform="scale(.74)" fill={`url(#${p}-foil)`} />
  </svg>;
}

const SEAL_TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const SEAL_PETALS = Array.from({ length: 18 }, (_, i) => i * 10);

/** The engraved ZEN sovereign seal: a slowly turning guilloché medallion. */
export function ZenSeal({ id, className }: { id: string; className?: string }) {
  const p = id.replace(/[^a-zA-Z0-9-]/g, "");
  return <svg className={`la zen-seal${className ? ` ${className}` : ""}`} viewBox="-120 -120 240 240" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${p}-foil`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff4d6" /><stop offset=".3" stopColor="#e3bd78" /><stop offset=".55" stopColor="#fff0c6" /><stop offset=".8" stopColor="#c2934d" /><stop offset="1" stopColor="#f2d9a0" /></linearGradient>
      <radialGradient id={`${p}-enamel`} cx=".36" cy=".32" r=".8"><stop stopColor="#2a5a74" /><stop offset=".5" stopColor="#0e2537" /><stop offset="1" stopColor="#040b15" /></radialGradient>
      <radialGradient id={`${p}-halo`}><stop offset=".55" stopColor="#7fe7d6" stopOpacity=".12" /><stop offset="1" stopColor="#7fe7d6" stopOpacity="0" /></radialGradient>
      <path id={`${p}-ring`} d="M0 -93a93 93 0 1 1 0 186a93 93 0 1 1 0 -186" />
    </defs>
    <circle r="119" fill={`url(#${p}-halo)`} />
    <circle r="113" stroke={`url(#${p}-foil)`} strokeWidth="1.6" />
    <circle r="108.5" stroke="#ecd29a" strokeOpacity=".28" strokeWidth=".7" />
    <g className="la-spin" style={vars({ "--dur": "140s" })}>
      <circle r="113" />
      <text fill={`url(#${p}-foil)`} fontSize="8.4" style={{ fontFamily: "var(--font-mono), ui-monospace, monospace", letterSpacing: ".16em" }}>
        <textPath href={`#${p}-ring`} textLength="580" lengthAdjust="spacing">ZEN AI CO. · SOVEREIGN CAPABILITY INFRASTRUCTURE · WASHINGTON, D.C. · MMXXVI ·</textPath>
      </text>
    </g>
    <circle r="84.5" stroke="#ecd29a" strokeOpacity=".42" strokeWidth=".8" />
    <g className="la-spin la-spin--rev" style={vars({ "--dur": "240s" })}>
      <circle r="84" />
      {SEAL_TICKS.map((a) => <line key={a} x1="0" y1={a % 30 === 0 ? -71 : -76} x2="0" y2="-82" stroke="#ecd29a" strokeOpacity={a % 30 === 0 ? .78 : .34} strokeWidth={a % 30 === 0 ? 1.3 : .6} transform={`rotate(${a})`} />)}
    </g>
    <g className="la-spin" style={vars({ "--dur": "90s" })}>
      <circle r="70" />
      {SEAL_PETALS.map((a) => <ellipse key={a} rx="68" ry="22" stroke="#86e1d0" strokeOpacity=".2" strokeWidth=".55" transform={`rotate(${a})`} />)}
    </g>
    <circle r="55" fill={`url(#${p}-enamel)`} stroke={`url(#${p}-foil)`} strokeWidth="2.2" />
    <circle r="49" stroke="#ecd29a" strokeOpacity=".3" strokeWidth=".6" />
    <path d={GLYPH} transform="scale(.6)" fill={`url(#${p}-foil)`} />
    <g className="la-spin" style={vars({ "--dur": "11s" })}>
      <circle r="55" stroke="#fff8e4" strokeOpacity=".85" strokeWidth="2.2" strokeDasharray="18 328" strokeLinecap="round" />
    </g>
  </svg>;
}

/** Living, resolution-independent artwork; motion pauses with its section. */
export default function CapabilityArt({ kind, id, fill = false }: { kind: CapabilityKind; id: string; fill?: boolean }) {
  const { w, h, Scene } = SCENES[kind];
  const p = id.replace(/[^a-zA-Z0-9-]/g, "");
  return <svg className={`capability-art capability-art--${kind} la`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={fill ? "xMidYMid slice" : "xMidYMid meet"} fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${p}-ink`} x1="0" y1="0" x2={w} y2={h} gradientUnits="userSpaceOnUse"><stop stopColor="#9ae3d4" /><stop offset=".5" stopColor="#e9d19a" /><stop offset="1" stopColor="#a99cf0" /></linearGradient>
      <linearGradient id={`${p}-gold`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff4d6" /><stop offset=".3" stopColor="#e3bd78" /><stop offset=".55" stopColor="#fff0c6" /><stop offset=".8" stopColor="#c2934d" /><stop offset="1" stopColor="#f2d9a0" /></linearGradient>
      {/* Straight rails need user-space units: a bounding-box gradient on a zero-height line paints nothing. */}
      <linearGradient id={`${p}-rail`} x1="0" y1="0" x2={w} y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#c2934d" /><stop offset=".35" stopColor="#f2d9a0" /><stop offset=".6" stopColor="#fff4d6" /><stop offset="1" stopColor="#e3bd78" /></linearGradient>
      <linearGradient id={`${p}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#b2eedc" stopOpacity=".2" /><stop offset="1" stopColor="#879ccc" stopOpacity=".04" /></linearGradient>
      <radialGradient id={`${p}-glow`}><stop stopColor="#7fe7d6" stopOpacity=".5" /><stop offset=".45" stopColor="#7fe7d6" stopOpacity=".12" /><stop offset="1" stopColor="#7fe7d6" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${p}-warm`}><stop stopColor="#ffd98a" stopOpacity=".28" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${p}-enamel`} cx=".36" cy=".32" r=".8"><stop stopColor="#2a5a74" /><stop offset=".5" stopColor="#0e2537" /><stop offset="1" stopColor="#040b15" /></radialGradient>
      <radialGradient id={`${p}-vignette`} cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#020a10" stopOpacity="0" /><stop offset="1" stopColor="#020a10" stopOpacity=".45" /></radialGradient>
      <pattern id={`${p}-grid`} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#b2d2c3" strokeWidth=".5" strokeOpacity=".09" /><circle r=".9" fill="#c3dfd1" fillOpacity=".16" /></pattern>
    </defs>
    <Scene p={p} />
  </svg>;
}
