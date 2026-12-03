/** Resolution-independent editorial artwork with a single, viewport-gated CSS signal. */
export default function CapabilityArt({ kind, id }: { kind: "build" | "transform" | "learn" | "partner"; id: string }) {
  return <svg className={`capability-art capability-art--${kind}`} viewBox="0 0 440 200" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-ink`} x1="40" y1="15" x2="390" y2="200" gradientUnits="userSpaceOnUse"><stop stopColor="#9ae3d4" /><stop offset=".5" stopColor="#e9d19a" /><stop offset="1" stopColor="#a294cc" /></linearGradient>
      <linearGradient id={`${id}-glass`}><stop stopColor="#b2eedc" stopOpacity=".15" /><stop offset="1" stopColor="#879ccc" stopOpacity=".025" /></linearGradient>
      <pattern id={`${id}-grid`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#b2d2c3" strokeWidth=".5" strokeOpacity=".1" /><circle r=".9" fill="#c3dfd1" fillOpacity=".18" /></pattern>
    </defs>
    <rect width="440" height="200" fill={`url(#${id}-grid)`} />
    <path d="M16 25V10h15M409 10h15v15M16 175v15h15M409 190h15v-15" stroke={`url(#${id}-ink)`} strokeOpacity=".6" />
    <g stroke={`url(#${id}-ink)`} strokeWidth="1.15" strokeLinejoin="round">
      {kind === "build" ? <>
        <path d="m220 25 65 36v76l-65 38-65-38V61Z" fill={`url(#${id}-glass)`} /><path d="m155 61 65 38 65-38M220 99v76" />
        <path d="m220 38 53 30v63l-53 31-53-31V68Z" opacity=".25" /><path d="M155 99H88V58H48M285 99h65v43h42M220 25V9M220 175v16" opacity=".65" />
        <path className="capability-art__signal" d="M48 58h40v41h67m130 0h65v43h42" strokeWidth="2" />
        {[[48,58],[88,58],[350,142],[392,142]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="7" fill="#0b232d" /><circle cx={x} cy={y} r="2" fill="#e4d09d" /></g>)}
        <path d="m194 67 26-15 26 15-26 15Z" fill="#dbe6cb" fillOpacity=".12" /><path d="m194 67 26 15v31l-26-15Zm52 0-26 15v31l26-15Z" opacity=".6" />
      </> : kind === "transform" ? <>
        {[0,1,2].map(i => <g key={i} transform={`translate(0 ${i*48})`}><rect x="42" y="35" width="84" height="30" rx="4" fill={`url(#${id}-glass)`} /><path d="M53 45h30m-30 9h53M126 50h38q24 0 24 25" opacity=".7" /></g>)}
        <path d="M188 75v49q0 25 27 25h36m-63-49h63m-63-25q0-25 27-25h36" opacity=".7" />
        <rect x="251" y="32" width="139" height="136" rx="9" fill={`url(#${id}-glass)`} /><path d="M251 66h139M266 49h52m-52 36h71m-71 19h100m-100 19h57" /><path className="capability-art__signal" d="M42 98h146q0 2 27 2h36" strokeWidth="2" />
        <path d="m331 143 11 10 26-27" strokeWidth="2" /><circle cx="349" cy="140" r="26" opacity=".5" />
      </> : kind === "learn" ? <>
        <path d="M65 145q71-22 155 0 84-22 155 0v19q-72-14-155 2-82-16-155-2Z" fill={`url(#${id}-glass)`} /><path d="M65 145v-27q69-24 155 5 84-29 155-5v27M220 123v43" />
        <path d="m220 16 44 26v51l-44 25-44-25V42Z" fill={`url(#${id}-glass)`} /><path d="m176 42 44 26 44-26M220 68v50m0-87 20 12-20 12-20-12Z" />
        <path d="M117 84h26V58h33M264 58h33v26h26" strokeDasharray="3 5" /><circle cx="106" cy="84" r="11" /><path d="m101 84 4 4 7-8" /><rect x="323" y="73" width="22" height="22" rx="4" /><path d="m331 78 6 6-6 6" /><path className="capability-art__signal" d="M80 176h280" />
      </> : <>
        {[0,1,2,3,4].map(i => <path key={i} d={`M38 ${55+i*18}C120 ${-5+i*18} 170 ${195-i*14} 220 ${105-i*2}S320 ${-5+i*18} 402 ${75+i*18}`} opacity={.22+i*.13} />)}
        <path className="capability-art__signal" d="M38 91C120 31 170 167 220 101S320 31 402 111" strokeWidth="2" />
        <rect x="191" y="70" width="58" height="58" rx="14" fill="#0b242c" /><image href="/media/zen-brand-logo-white-96.webp" x="203" y="82" width="34" height="34" />
        <circle cx="82" cy="78" r="13" fill="#0b242c" /><circle cx="358" cy="102" r="13" fill="#0b242c" /><path d="M77 78h10m-5-5v10M353 102h10m-5-5v10" />
      </>}
    </g>
  </svg>;
}
