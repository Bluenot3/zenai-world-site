import styles from "./compute-module.module.css";

const CENTER_X = 175;
const CENTER_Y = 145;
const plane = (height: number) => `matrix(.94 .43 -.94 .43 ${CENTER_X} ${CENTER_Y - height})`;
const point = (x: number, y: number, h: number) => `${CENTER_X + .94 * (x - y)},${CENTER_Y + .43 * (x + y) - h}`;

function corners(x: number, y: number, width: number, depth: number, cut: number) {
  return [
    [x + cut, y], [x + width - cut, y], [x + width, y + cut],
    [x + width, y + depth - cut], [x + width - cut, y + depth],
    [x + cut, y + depth], [x, y + depth - cut], [x, y + cut],
  ] as const;
}

type Layer = {
  x: number; y: number; width: number; depth: number; cut: number;
  h: number; thickness: number; face: string; left: string; right: string; edge: string;
};

function LayerFace({ x, y, width, depth, cut, h, thickness, face, left, right, edge }: Layer) {
  const outline = corners(x, y, width, depth, cut);
  const wall = (a: (typeof outline)[number], b: (typeof outline)[number]) =>
    [point(...a, h), point(...b, h), point(...b, h - thickness), point(...a, h - thickness)].join(" ");

  return <g strokeLinejoin="round">
    {[[2, 3], [3, 4], [4, 5], [5, 6]].map(([a, b], index) => (
      <polygon key={a} points={wall(outline[a], outline[b])}
        fill={index < 2 ? right : left} stroke={edge} strokeWidth=".48" />
    ))}
    <polygon transform={plane(h)} points={outline.map(p => p.join(",")).join(" ")} fill={face} stroke={edge} strokeWidth=".85" />
  </g>;
}

const lanes = [-54, -46, -38, -30, -22, -14, -6, 2, 10, 18, 26, 34, 42, 50];
const quadrants = [0, 90, 180, 270];

function fanout(x: number, index: number) {
  const target = x * .66 - 3;
  const bend = -64 + (index % 5) * 2.2;
  return `M ${x} -77 V ${bend} l ${target - x} ${Math.abs(target - x)} V -31`;
}

const dies = [
  { x: -44, y: -29, width: 59, depth: 55, type: "core" },
  { x: 24, y: -28, width: 25, depth: 25, type: "logic" },
  { x: 24, y: 5, width: 25, depth: 20, type: "logic" },
  { x: -43, y: 35, width: 24, depth: 13, type: "memory" },
  { x: -12, y: 35, width: 24, depth: 13, type: "memory" },
] as const;

export default function ComputeModule({ id }: { id: string }) {
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <figure className={styles.figure} aria-hidden="true">
      <svg className={styles.art} viewBox="0 28 350 238" width="350" height="238" fill="none" data-compute-module focusable="false">
        <defs>
          <radialGradient id={`${id}-shadow`}>
            <stop stopColor="#020b12" stopOpacity=".91" />
            <stop offset=".7" stopColor="#040c15" stopOpacity=".46" />
            <stop offset="1" stopColor="#040c15" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-light`}>
            <stop stopColor="#72d3bb" stopOpacity=".23" />
            <stop offset=".78" stopColor="#68b9a6" stopOpacity=".08" />
            <stop offset="1" stopColor="#6bc5af" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-board`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#304d56" /><stop offset=".46" stopColor="#142c34" />
            <stop offset=".74" stopColor="#24474e" /><stop offset="1" stopColor="#142a32" />
          </linearGradient>
          <linearGradient id={`${id}-interposer`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#688b83" /><stop offset=".32" stopColor="#2b4e50" />
            <stop offset=".78" stopColor="#1f3d46" /><stop offset="1" stopColor="#43656a" />
          </linearGradient>
          <linearGradient id={`${id}-package`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#34535f" /><stop offset=".42" stopColor="#142e3b" />
            <stop offset="1" stopColor="#1c343e" />
          </linearGradient>
          <linearGradient id={`${id}-silicon`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#5f8180" /><stop offset=".26" stopColor="#244b54" />
            <stop offset=".66" stopColor="#172936" /><stop offset="1" stopColor="#456777" />
          </linearGradient>
          <linearGradient id={`${id}-alloy`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#b9d3c2" /><stop offset=".36" stopColor="#659b97" />
            <stop offset=".72" stopColor="#84949b" /><stop offset="1" stopColor="#dbc093" />
          </linearGradient>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#729592" /><stop offset=".2" stopColor="#3c5b63" />
            <stop offset=".34" stopColor="#163640" /><stop offset=".8" stopColor="#11272f" />
            <stop offset="1" stopColor="#081920" />
          </linearGradient>
          <pattern id={`${id}-mesh`} width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 0h5M0 0v5" stroke="#c5dacd" strokeOpacity=".17" strokeWidth=".48" />
            <circle cx="2.5" cy="2.5" r=".45" fill="#9fd6c3" opacity=".36" />
          </pattern>
          <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#9de4cc" stopOpacity="0" /><stop offset=".76" stopColor="#abf2db" stopOpacity=".08" />
            <stop offset="1" stopColor="#c4fbe2" stopOpacity=".5" />
          </linearGradient>
          <clipPath id={`${id}-die-mask`}><rect x="-40" y="-25" width="51" height="47" rx="1" /></clipPath>
        </defs>

        <ellipse cx="174" cy="174" rx="168" ry="87" fill={paint("light")} />
        <ellipse cx="175" cy="205" rx="144" ry="48" fill={paint("shadow")} />

        {/* Registration frame and two inset laminated substrates. */}
        <g transform={plane(-23)} stroke="#8baba8" strokeWidth=".7">
          <path d="M-97-73v-24h24m146 0h24v24m0 146v24H73m-146 0h-24V73" opacity=".6" />
          <rect x="-91" y="-91" width="182" height="182" rx="7" strokeDasharray="1.4 5.4" opacity=".28" />
          {quadrants.map(r => <path key={r} transform={`rotate(${r})`} d="M-61-96h30m5 0h3m73 0h23M-95-21h-7m7 9h-4" opacity=".43"/>)}
        </g>
        <LayerFace x={-88} y={-88} width={176} depth={176} cut={17} h={-8} thickness={11}
          face={paint("board")} left="#102430" right={paint("metal")} edge="#698b8c" />
        <LayerFace x={-84} y={-84} width={168} depth={168} cut={15} h={-1} thickness={7}
          face={paint("board")} left="#263e43" right="#152f3b" edge="#72938e" />
        <LayerFace x={-79} y={-79} width={158} depth={158} cut={13} h={6} thickness={5}
          face={paint("interposer")} left="#24434b" right="#31515a" edge={paint("alloy")} />

        <g transform={plane(6)}>
          {/* Several parallel routes converge on the compute package. */}
          {quadrants.map((rotation, q) => (
            <g key={rotation} transform={`rotate(${rotation})`}>
              <path d="M-62-73H62M-70-66v18m140-18v18" stroke="#8eb8b3" strokeWidth=".7" opacity=".52" />
              {lanes.map((x, i) => <g key={x}>
                <path d={fanout(x, i)} stroke={i % 4 === 1 ? "#cdbd95" : "#a3c9bd"} strokeWidth={i % 4 === 1 ? ".83" : ".58"} opacity={i % 4 === 1 ? ".63" : ".38"} />
                <rect x={x - 1.6} y="-77" width="3.2" height="5" rx=".65" fill={i % 4 === 1 ? "#dbc69e" : "#a6c1b5"} opacity={i % 4 === 1 ? ".93" : ".66"} />
                {i % 4 === 0 && <circle cx={x} cy="-66" r="1.1" fill="#1f4b4d" stroke="#a3cbbe" strokeWidth=".47" />}
              </g>)}
              <path d={fanout(lanes[(q * 3 + 2) % lanes.length], (q * 3 + 2) % lanes.length)} pathLength="100"
                className={styles.signal} style={{ animationDelay: `${-.95 * q}s` }}
                stroke={q % 2 ? "#f1dbab" : "#beffe7"} strokeWidth="1.6" strokeLinecap="round" />
              <path d="M-67-57v-9l8-8h7m105 0h8l8 8v10" stroke={paint("alloy")} strokeWidth="1.25" opacity=".79" />
            </g>
          ))}
        </g>

        {/* The package exposes an etched array and four separately bonded dies. */}
        <g className={styles.socket} transform={plane(7)}>
          <rect x="-56" y="-55" width="112" height="113" fill="#143537" stroke="#edcb86" strokeWidth="2"/>
          {lanes.map(x => <path key={x} d={`M${x} -55v112`} stroke="#8df9d8" strokeWidth="2" strokeDasharray="2 6"/>)}
        </g>
        <g className={styles.chip}>
          <LayerFace x={-58} y={-57} width={116} depth={116} cut={7} h={14} thickness={8}
            face={paint("package")} left="#122c35" right={paint("metal")} edge={paint("alloy")} />
          <g transform={plane(14)}>
            <path d="M-50-44v-6h14m74 0h11v10m0 80v10H35m-70 0h-15V39" stroke="#b7d5c2" strokeWidth="1.1" opacity=".77" />
            <path d="M-54-37h16m-16 6h16m-16 77h15M51-41h-10m10 6h-9m11 71H36M30-55v15m6-15v15m6-15v15" stroke="#d0bf99" strokeWidth=".85" opacity=".60" />
          </g>
          <g className={styles.silicon}>
            {dies.map(({ x, y, width, depth, type }) => (
              <LayerFace key={`${x}:${y}`} x={x} y={y} width={width} depth={depth} cut={type === "core" ? 4 : 2.5}
                h={type === "core" ? 22 : 19} thickness={type === "core" ? 8 : 5}
                face={paint("silicon")} left="#17333c" right={paint("metal")} edge={paint("alloy")} />
            ))}
            <g transform={plane(22)} clipPath={paint("die-mask")}>
              <rect x="-40" y="-25" width="51" height="47" fill={paint("mesh")} />
              <path d="M-40 0h51M-14-25v47M-37-22h15v15h-15zM-7 5H8v14H-7z"
                stroke="#92c3bd" strokeOpacity=".7" strokeWidth=".85" />
              <path d="M-39-12h15m17-5H9m-16 4H9m-16 4H9m-16 4H9m-47 12h18m-18 5h18m-18 5h18"
                stroke="#abc6b5" strokeOpacity=".58" strokeWidth=".54" />
              <rect className={styles.sweep} x="-69" y="-26" width="29" height="49" fill={paint("sweep")} />
            </g>
            <g transform={plane(19)} stroke="#b4d2c9" strokeWidth=".62" opacity=".62">
              {[29, 33, 37, 41, 45].map(x => <path key={x} d={`M${x}-24v16m0 17v12`}/>)}
              {[38, 42, 46].map(y => <path key={y} d={`M-39 ${y}h16m15 0H8`}/>)}
            </g>
            <g transform={plane(14)}>
              {[[-53,-43],[52,-37],[52,36],[-52,43]].map(([x,y], i) => (
                <circle key={i} className={styles.status} cx={x} cy={y} r="1.65" fill={i % 2 ? "#ffe0a3" : "#d3f8df"} style={{ animationDelay: `${i * -.92}s` }} />
              ))}
            </g>
          </g>
        </g>
        <image
          href="/media/holiday/evergreen-garland.webp"
          className={styles.garland}
          x="23"
          y="141"
          width="304"
          height="102"
        />
      </svg>
      <figcaption className={styles.legend}><span />Context into action</figcaption>
    </figure>
  );
}
