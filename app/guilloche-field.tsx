/** Static engraved linework replaces the continuously redrawn full-screen canvas. */
export default function GuillocheField() {
  return (
    <svg className="guilloche-field" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="zen-engraved-weave" width="180" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
          <defs><path id="zen-weave-engraving" d="M-90 30Q0-20 90 30T270 30M-90 60Q0 10 90 60T270 60M-90 90Q0 40 90 90T270 90M-90 120Q0 70 90 120T270 120" /></defs>
          <use href="#zen-weave-engraving" stroke="#138c89" strokeOpacity=".13" strokeWidth=".65" />
          <use href="#zen-weave-engraving" transform="translate(0 1.2)" stroke="#fff" strokeOpacity=".5" strokeWidth=".55" />
          <path d="M20-60Q65 0 20 60T20 180M80-60Q125 0 80 60T80 180M140-60Q185 0 140 60T140 180" stroke="#a38043" strokeOpacity=".09" strokeWidth=".55" />
        </pattern>
        <radialGradient id="zen-weave-fade"><stop stopColor="white" /><stop offset="1" stopColor="white" stopOpacity=".08" /></radialGradient>
        <mask id="zen-weave-mask"><rect width="1440" height="1000" fill="url(#zen-weave-fade)" /></mask>
      </defs>
      <rect width="1440" height="1000" fill="url(#zen-engraved-weave)" mask="url(#zen-weave-mask)" />
      <g stroke="#12857e" strokeOpacity=".065" strokeWidth=".8">
        {[0,1,2,3,4,5,6,7].map(i => <ellipse key={i} cx="1140" cy="320" rx={150+i*18} ry={155+i*15} transform={`rotate(${i*8} 1140 320)`} />)}
      </g>
    </svg>
  );
}
