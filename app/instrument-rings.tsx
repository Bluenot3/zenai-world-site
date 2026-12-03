import styles from "./instrument-rings.module.css";

/** Resolution-independent ringwork for the site's operating diagrams. */
export default function InstrumentRings({ id, gold = false }: { id: string; gold?: boolean }) {
  const accent = gold ? "#b98235" : "#138e91";
  const light = gold ? "#ffebb8" : "#a7f4e6";
  return (
    <svg className={styles.rings} data-finish={gold ? "gold" : "teal"} viewBox="0 0 400 400" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-metal`} x1="55" y1="28" x2="333" y2="379" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset=".19" stopColor={light} />
          <stop offset=".36" stopColor={accent} />
          <stop offset=".5" stopColor="#fafffa" />
          <stop offset=".64" stopColor={gold ? "#d1a25b" : "#8e9ab9"} />
          <stop offset=".83" stopColor={gold ? "#fff0cd" : "#d5f6ed"} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
        <linearGradient id={`${id}-light`} x1="0" y1="50" x2="400" y2="310" gradientUnits="userSpaceOnUse">
          <stop stopColor={light} />
          <stop offset=".5" stopColor={accent} />
          <stop offset="1" stopColor={gold ? "#ddb966" : "#8b72c7"} />
        </linearGradient>
        <radialGradient id={`${id}-glass`} cx=".3" cy=".16" r=".85">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset=".45" stopColor={light} stopOpacity=".13" />
          <stop offset=".83" stopColor={accent} stopOpacity=".04" />
          <stop offset="1" stopColor={accent} stopOpacity=".2" />
        </radialGradient>
        <mask id={`${id}-engraving-band`}>
          <circle cx="200" cy="200" r="177" fill="white" />
          <circle cx="200" cy="200" r="160" fill="black" />
        </mask>
      </defs>
      <circle cx="200" cy="200" r="195" stroke={accent} strokeOpacity=".24" />
      <circle cx="200" cy="201" r="191" stroke={accent} strokeOpacity=".24" strokeWidth="5" />
      <circle cx="200" cy="200" r="187" stroke={`url(#${id}-metal)`} strokeWidth="12" />
      <circle cx="200" cy="200" r="192" stroke="#fff" strokeOpacity=".85" strokeWidth="1.25" />
      <circle cx="200" cy="200" r="194" stroke={gold ? "#79541f" : "#19555d"} strokeOpacity=".2" strokeWidth=".65" />
      <circle cx="200" cy="200" r="187" stroke={accent} strokeOpacity=".23" strokeWidth="5" strokeDasharray=".6 3" />
      <circle cx="200" cy="200" r="180" stroke="#fff" strokeOpacity=".9" />
      <circle cx="200" cy="200" r="183" stroke={gold ? "#704f2e" : "#1e5a60"} strokeOpacity=".38" strokeWidth=".65" />
      <circle cx="200" cy="200" r="189" stroke="#fff" strokeOpacity=".75" strokeWidth=".55" />
      <circle cx="200" cy="200" r="179" stroke={accent} strokeOpacity=".28" strokeWidth=".65" />
      <circle cx="200" cy="200" r="176" stroke={accent} strokeOpacity=".12" />
      <circle cx="200" cy="200" r="172" stroke={accent} strokeOpacity=".26" />
      <g mask={`url(#${id}-engraving-band)`} stroke={accent} strokeOpacity=".22" strokeWidth=".6">
        <g className={styles.engraving}>
          {Array.from({ length: 12 }, (_, index) => <ellipse key={index} cx="200" cy="200" rx="183" ry="155" transform={`rotate(${index * 15} 200 200)`} />)}
        </g>
      </g>
      {/* Dashed circles produce hundreds of precise engraved marks with two SVG nodes. */}
      <circle cx="200" cy="200" r="166" pathLength="100" stroke={accent} strokeOpacity=".42" strokeWidth="4" strokeDasharray=".075 1.175" />
      <circle cx="200" cy="200" r="163" pathLength="100" stroke={accent} strokeOpacity=".55" strokeWidth="8" strokeDasharray=".12 6.13" transform="rotate(-90 200 200)" />
      <circle cx="200" cy="200" r="157" fill={`url(#${id}-glass)`} />
      <circle cx="200" cy="200" r="155" stroke={`url(#${id}-metal)`} strokeWidth="2" />
      <circle cx="200" cy="200" r="151" stroke="#fff" strokeOpacity=".85" />
      <circle cx="200" cy="200" r="146" stroke={accent} strokeOpacity=".1" />
      <circle cx="200" cy="200" r="148" pathLength="360" stroke={accent} strokeOpacity=".27" strokeWidth="1.8" strokeDasharray=".14 2.86" />
      <path d="M66 147A143 143 0 0 1 321 112" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeOpacity=".8" />
      <path d="M82 291A149 149 0 0 0 318 291" stroke={accent} strokeWidth="1" strokeLinecap="round" strokeOpacity=".18" />
      <g className={styles.orbit} stroke={`url(#${id}-light)`} strokeWidth="4" strokeLinecap="round">
        <circle cx="200" cy="200" r="196" pathLength="100" stroke={accent} strokeOpacity=".13" strokeWidth="10" strokeDasharray="23 77" />
        <circle cx="200" cy="200" r="196" pathLength="100" strokeDasharray="23 77" />
        <circle cx="396" cy="200" r="3.5" fill="#fff" stroke={accent} strokeWidth="1.2" />
        <circle cx="200" cy="200" r="192" pathLength="100" stroke={accent} strokeOpacity=".7" strokeWidth="2" strokeDasharray="8 92" transform="rotate(180 200 200)" />
      </g>
      <g className={styles.counterOrbit} stroke={`url(#${id}-metal)`} strokeLinecap="round">
        <circle cx="200" cy="200" r="174" pathLength="100" strokeDasharray="19 81" strokeWidth="3" />
        <circle cx="200" cy="200" r="180" pathLength="100" stroke="#fff" strokeOpacity=".95" strokeDasharray="8 92" strokeWidth="2.5" />
      </g>
      <g fill={accent}>
        {[0, 90, 180, 270].map(angle => <path key={angle} d="m200 42 3 5h-6z" transform={`rotate(${angle} 200 200)`} />)}
      </g>
      <g stroke={accent} strokeOpacity=".48" fill={gold ? "#fbefd4" : "#e4f5ee"}>
        {[45,135,225,315].map(angle => <g key={angle} transform={`rotate(${angle} 200 200)`}><circle cx="200" cy="13" r="2.5" /><path d="m198.7 14.3 2.6-2.6" strokeWidth=".65" /></g>)}
      </g>
    </svg>
  );
}
