"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type FlowSculptureKind = "gyroscope" | "strata" | "prism" | "iris" | "ribbon" | "constellation";

const id = "zen-flow-material";
const material = (name: string) => `url(#${id}-${name})`;

// One shared material palette keeps the initial HTML small across both cycles.
export function FlowSculptureMaterials() {
  return (
    <svg className="flow-sculpture-materials" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-metal`} x1="12%" y1="6%" x2="83%" y2="95%">
          <stop stopColor="#fffde9" /><stop offset=".18" stopColor="#dbbd77" /><stop offset=".36" stopColor="#58756a" />
          <stop offset=".49" stopColor="#f7f2d8" /><stop offset=".57" stopColor="#c8a45c" /><stop offset=".77" stopColor="#5c775f" /><stop offset="1" stopColor="#e1c989" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="8%" y1="0%" x2="88%" y2="100%">
          <stop stopColor="#efffff" stopOpacity=".94" /><stop offset=".24" stopColor="#abdcd0" stopOpacity=".72" />
          <stop offset=".54" stopColor="#27887c" stopOpacity=".85" /><stop offset=".78" stopColor="#0e514c" /><stop offset="1" stopColor="#b4d3ad" stopOpacity=".92" />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop stopColor="#ffffff" /><stop offset=".3" stopColor="#f6e6b7" /><stop offset=".58" stopColor="#6aab99" /><stop offset="1" stopColor="#183c36" />
        </linearGradient>
        <radialGradient id={`${id}-core`} cx="32%" cy="23%" r="78%">
          <stop stopColor="#f6fff5" /><stop offset=".18" stopColor="#b5f6d8" /><stop offset=".45" stopColor="#46b29a" /><stop offset=".76" stopColor="#1c6056" /><stop offset="1" stopColor="#102f2e" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#1d574a" stopOpacity=".22" /><stop offset="1" stopColor="#1d574a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-facet`}><path d="M80 17 129 48 123 112 80 141 36 111 31 48Z" /></clipPath>
      </defs>
    </svg>
  );
}

/* Native vector fallbacks remain visible before the detailed artwork loads. */
function VectorSculpture({ kind }: { kind: FlowSculptureKind }) {
  return (
    <svg className="flow-sculpture__vector" viewBox="0 0 160 160" width="160" height="160" aria-hidden="true" focusable="false">

      <ellipse className="flow-sculpture__shadow" cx="80" cy="139" rx="49" ry="10" fill={material("shadow")} />

      {kind === "gyroscope" && <>
        <g className="flow-sculpture__gyro-back" fill="none">
          <ellipse cx="80" cy="79" rx="61" ry="28" stroke="#25574c" strokeWidth="7" />
          <ellipse cx="80" cy="77" rx="61" ry="28" stroke={material("metal")} strokeWidth="5" />
          <ellipse cx="80" cy="76" rx="61" ry="26" stroke="#fffbe0" strokeWidth=".7" opacity=".8" />
          <circle cx="21" cy="76" r="4" fill={material("core")} stroke="#fff6d4" strokeWidth="1" />
        </g>
        <g className="flow-sculpture__gyro-cage" fill="none">
          <ellipse cx="80" cy="79" rx="26" ry="60" stroke="#1b5148" strokeWidth="6" />
          <ellipse cx="80" cy="78" rx="25" ry="60" stroke={material("metal")} strokeWidth="4" />
          <ellipse cx="80" cy="77" rx="22" ry="59" stroke="#fffbe2" strokeWidth=".6" opacity=".7" />
        </g>
        <g className="flow-sculpture__core">
          <circle cx="80" cy="78" r="25" fill={material("core")} stroke={material("edge")} strokeWidth="1.2" />
          <ellipse cx="72" cy="69" rx="12" ry="6" fill="#e8fff8" opacity=".35" transform="rotate(-34 72 69)" />
          <path d="M61 88Q80 101 98 83" fill="none" stroke="#baf6db" strokeWidth=".8" opacity=".45" />
        </g>
        <g className="flow-sculpture__gyro-front" fill="none">
          <ellipse cx="80" cy="80" rx="57" ry="35" stroke={material("metal")} strokeWidth="3" />
          <ellipse cx="80" cy="80" rx="59" ry="37" stroke="#fffce6" strokeWidth=".6" opacity=".65" />
          <circle cx="135" cy="72" r="3.5" fill={material("core")} stroke="#fff6d4" strokeWidth="1" />
        </g>
      </>}

      {kind === "strata" && <>
        {[0, 1, 2, 3, 4].map(layer => <g key={layer} className="flow-sculpture__stratum" style={{ "--layer": layer } as CSSProperties}>
          <path d={`M29 ${88-layer*13}Q25 ${85-layer*13} 30 ${82-layer*13}L75 ${56-layer*13}Q80 ${53-layer*13} 85 ${56-layer*13}L130 ${82-layer*13}Q135 ${85-layer*13} 131 ${88-layer*13}L85 ${115-layer*13}Q80 ${118-layer*13} 75 ${115-layer*13}Z`} fill={material("glass")} stroke={material("edge")} strokeWidth="1.2" />
          <path d={`M29 ${88-layer*13}L75 ${115-layer*13}Q80 ${118-layer*13} 85 ${115-layer*13}L131 ${88-layer*13}V${92-layer*13}L85 ${119-layer*13}Q80 ${122-layer*13} 75 ${119-layer*13}L29 ${92-layer*13}Z`} fill="#164e47" opacity=".6" />
          <path d={`M33 ${83-layer*13}L76 ${58-layer*13}Q80 ${55-layer*13} 85 ${58-layer*13}`} fill="none" stroke="#edfff4" strokeWidth="1" opacity=".8" />
          <path d={`M56 ${84-layer*13} 80 ${70-layer*13} 104 ${84-layer*13} 80 ${98-layer*13}Z`} fill="none" stroke="#d9f3d7" strokeWidth=".65" opacity=".6" />
        </g>)}
        <path className="flow-sculpture__axis" d="M80 11V130" stroke="#fff8cd" strokeWidth="1.1" strokeDasharray="3 8" opacity=".75" />
      </>}

      {kind === "prism" && <>
        <g className="flow-sculpture__prism-body">
          <path d="M80 17 129 48 123 112 80 141 36 111 31 48Z" fill={material("glass")} stroke={material("edge")} strokeWidth="1.4" />
          <path d="M80 17 80 79 31 48Z" fill="#e8fff4" opacity=".53" />
          <path d="M80 17 129 48 80 79Z" fill="#bdcda7" opacity=".58" />
          <path d="M31 48 80 79 36 111Z" fill="#367e78" opacity=".68" />
          <path d="M129 48 123 112 80 79Z" fill="#123e39" opacity=".61" />
          <path d="M80 79 123 112 80 141Z" fill="#a6c485" opacity=".4" />
          <path d="M80 79 80 141 36 111Z" fill="#123e39" opacity=".48" />
          <g clipPath={`url(#${id}-facet)`}>
            <g className="flow-sculpture__prism-light">
              <path d="M-20 113 147 17 169 35 0 132Z" fill="#f8ffe0" opacity=".3" />
              <path d="M-20 116 147 20" stroke="#ffffff" strokeWidth="1.5" opacity=".8" />
            </g>
          </g>
          <path d="M80 17V141M31 48 123 112M129 48 36 111" fill="none" stroke={material("edge")} strokeWidth="1" opacity=".85" />
          <path d="M53 62 80 45 107 62 105 96 80 113 55 96Z" fill="none" stroke="#deffe5" strokeWidth=".8" opacity=".62" />
          <circle className="flow-sculpture__prism-heart" cx="80" cy="79" r="7" fill={material("core")} stroke="#d9f9b8" strokeWidth="1" />
        </g>
        <g className="flow-sculpture__satellites" fill="#fcf8d9" stroke="#6b9f7d" strokeWidth=".8">
          <circle cx="27" cy="83" r="3" /><circle cx="127" cy="126" r="2" /><circle cx="135" cy="32" r="2.7" />
        </g>
      </>}

      {kind === "iris" && <>
        <g className="flow-sculpture__iris-housing">
          <circle cx="80" cy="80" r="58" fill="#214b40" stroke={material("metal")} strokeWidth="6" />
          <circle cx="80" cy="80" r="54" fill={material("glass")} stroke="#d6ddb2" strokeWidth=".8" />
          <circle cx="80" cy="80" r="50" fill="none" stroke="#adc6a5" strokeWidth="3" strokeDasharray=".8 3.7" opacity=".8" />
          <circle cx="80" cy="80" r="45" fill="#153d38" stroke="#dabd77" strokeWidth="1.2" />
          {[0,1,2,3].map(n => <circle key={n} cx="80" cy="24" r="2" fill="#fff4cb" transform={`rotate(${n*90} 80 80)`} />)}
        </g>
        <g className="flow-sculpture__iris-rotor">
          {[0,1,2,3,4,5,6,7].map(n => <g key={n} transform={`rotate(${n*45} 80 80)`}>
            <path className="flow-sculpture__iris-blade" d="M80 35C104 35 122 48 124 68L94 78 77 64 58 48Z" fill={material("metal")} stroke="#ecedc7" strokeWidth=".65" />
          </g>)}
          <circle cx="80" cy="80" r="15" fill={material("core")} stroke="#e6ecc9" strokeWidth="1" />
          <circle cx="76" cy="75" r="3.5" fill="#f4fff2" opacity=".75" />
        </g>
      </>}

      {kind === "ribbon" && <>
        <g className="flow-sculpture__ribbon-back" fill="none" strokeLinecap="round">
          <path d="M41 119C-6 66 86-15 124 42S41 150 38 100 106 29 122 68" stroke="#153f3d" strokeWidth="13" />
          <path d="M41 119C-6 66 86-15 124 42S41 150 38 100 106 29 122 68" stroke={material("glass")} strokeWidth="10" />
          <path d="M41 116C-6 63 86-18 124 39S41 147 38 97 106 26 122 65" stroke="#eaffeb" strokeWidth=".9" opacity=".75" />
        </g>
        <g className="flow-sculpture__ribbon-front" fill="none" strokeLinecap="round">
          <path d="M36 60C5 105 86 159 122 112S110 16 73 47 32 125 91 128" stroke="#475b42" strokeWidth="12" />
          <path d="M36 59C5 104 86 158 122 111S110 15 73 46 32 124 91 127" stroke={material("metal")} strokeWidth="9" />
          <path d="M35 58C4 103 85 157 121 110S109 14 72 45 31 123 90 126" stroke="#fffae4" strokeWidth=".8" opacity=".85" />
          <path className="flow-sculpture__ribbon-signal" d="M36 59C5 104 86 158 122 111S110 15 73 46 32 124 91 127" stroke="#fffde9" strokeWidth="2" strokeDasharray="12 370" />
        </g>
      </>}

      {kind === "constellation" && <>
        <g className="flow-sculpture__network" fill="none">
          <path d="M80 23 128 51 128 109 80 138 31 109 31 51ZM31 51 128 109M80 23V138M128 51 31 109" stroke="#699581" strokeWidth="1" opacity=".7" />
          <path d="M80 23 80 78 128 109M31 51 80 78 80 138M128 51 80 78 31 109" stroke={material("metal")} strokeWidth="2.2" />
          <path className="flow-sculpture__network-signal" d="M80 23 80 78 128 109M31 51 80 78 80 138M128 51 80 78 31 109" stroke="#f8ffde" strokeWidth="2.4" strokeDasharray="9 123" />
          {[[80,23],[128,51],[128,109],[80,138],[31,109],[31,51]].map(([x,y],n) => <g key={n}>
            <circle className="flow-sculpture__network-node" cx={x} cy={y} r={n%2 ? 9 : 7} fill={material("core")} stroke={material("edge")} strokeWidth="1.1" style={{ "--node": n } as CSSProperties} />
            <circle cx={x-2} cy={y-3} r="2" fill="#faffdf" opacity=".7" />
          </g>)}
        </g>
        <g className="flow-sculpture__network-core">
          <path d="M80 56 101 68 101 91 80 104 59 91 59 68Z" fill={material("glass")} stroke={material("edge")} strokeWidth="1.5" />
          <path d="M59 68 80 81 101 68M80 81V104" fill="none" stroke="#e6ffd6" strokeWidth="1" opacity=".85" />
          <path d="M59 68 80 56 101 68 80 81Z" fill="#f2ffdb" opacity=".35" />
          <circle cx="80" cy="79" r="4" fill="#edffda" />
        </g>
      </>}
    </svg>
  );
}


// The existing vector sculpture is a complete fallback during image loading or
// failure. Masks are attached only after the low-priority image has loaded, so
// decorative highlights cannot issue an early competing CSS image request.
export default function FlowSculpture({ kind }: { kind: FlowSculptureKind }) {
  const image = useRef<HTMLImageElement>(null);
  const [mask, setMask] = useState("");
  const ready = Boolean(mask);
  const src = `/brand-artwork/zen-flow-${kind}-v2-512.webp`;
  useEffect(() => {
    const current = image.current;
    setMask(current?.complete && current.naturalWidth ? (current.currentSrc || src) : "");
  }, [src]);
  return (
    <span className={`flow-sculpture flow-sculpture--${kind}`} data-material-ready={ready} aria-hidden="true">
      <span className="flow-sculpture__assembly">
        <span className="flow-sculpture__fallback"><VectorSculpture kind={kind} /></span>
        <picture>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={image} className="flow-sculpture__render" src={src} width={512} height={512}
            srcSet={[256, 384, 512, 768].map(width => `/brand-artwork/zen-flow-${kind}-v2-${width}.webp ${width}w`).join(", ")}
            sizes="(max-width: 380px) 46px, (max-width: 760px) 56px, (max-width: 1229px) 72px, 86px"
            alt="" loading="lazy" decoding="async" fetchPriority="low" draggable={false}
            onLoad={event => setMask(event.currentTarget.currentSrc || src)} onError={() => setMask("")} />
        </picture>
        {ready && <span className="flow-sculpture__finish" style={{ "--sculpture-mask": `url("${mask}")` } as CSSProperties}>
          <span className="flow-sculpture__reflection" />
          <span className="flow-sculpture__caustic" />
        </span>}
      </span>
      {ready && <span className="flow-sculpture__lightwork">
        <i className="flow-sculpture__glint flow-sculpture__glint--a" />
        <i className="flow-sculpture__glint flow-sculpture__glint--b" />
      </span>}
    </span>
  );
}
