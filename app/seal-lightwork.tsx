/** Engraved ornament for the existing hero seal; the logo and lettering stay still. */
export default function SealLightwork() {
  return (
    <svg className="seal-lightwork" viewBox="0 0 400 400" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hero-seal-spectrum" x1="40" y1="35" x2="360" y2="350" gradientUnits="userSpaceOnUse">
          <stop stopColor="#075c70" />
          <stop offset=".28" stopColor="#09bba7" />
          <stop offset=".51" stopColor="#ddfff4" />
          <stop offset=".72" stopColor="#7760b0" />
          <stop offset="1" stopColor="#c39142" />
        </linearGradient>
        <linearGradient id="hero-seal-metal" x1="55" y1="16" x2="336" y2="386" gradientUnits="userSpaceOnUse">
          <stop stopColor="#eafff7" />
          <stop offset=".15" stopColor="#4d918b" />
          <stop offset=".28" stopColor="#faffef" />
          <stop offset=".44" stopColor="#a7cfc7" />
          <stop offset=".57" stopColor="#647b8b" />
          <stop offset=".72" stopColor="#f6e7be" />
          <stop offset=".87" stopColor="#b89860" />
          <stop offset="1" stopColor="#d3eee5" />
        </linearGradient>
        <mask id="hero-seal-engraving-band">
          <circle cx="200" cy="200" r="194" fill="white" />
          <circle cx="200" cy="200" r="169" fill="black" />
        </mask>
      </defs>
      <circle cx="200" cy="200" r="194" stroke="#196b70" strokeOpacity=".4" />
      <circle cx="200" cy="200" r="191" stroke="#fff" strokeWidth="2" />
      <circle cx="200" cy="200" r="202" stroke="url(#hero-seal-metal)" strokeWidth="5" />
      <circle cx="200" cy="200" r="204.5" stroke="#ffffff" strokeOpacity=".85" strokeWidth=".65" />
      <circle cx="200" cy="200" r="199" stroke="#1a5358" strokeOpacity=".45" strokeWidth=".6" />
      <circle cx="200" cy="200" r="202" pathLength="360" stroke="#244e57" strokeOpacity=".48" strokeWidth="3" strokeDasharray=".13 1.87" />
      <circle cx="200" cy="200" r="168" stroke="#1d8b83" strokeOpacity=".32" />
      <g mask="url(#hero-seal-engraving-band)">
        <g className="seal-lightwork__engraving" stroke="url(#hero-seal-spectrum)" strokeOpacity=".48" strokeWidth=".8">
          {Array.from({ length: 24 }, (_, index) => <ellipse key={index} cx="200" cy="200" rx="196" ry="170" transform={`rotate(${index * 7.5} 200 200)`} />)}
        </g>
      </g>
      <circle cx="200" cy="200" r="162" pathLength="360" stroke="#237777" strokeOpacity=".42" strokeWidth="3" strokeDasharray=".15 1.85" />
      <circle cx="200" cy="200" r="160" pathLength="360" stroke="#376467" strokeOpacity=".6" strokeWidth="7" strokeDasharray=".25 29.75" transform="rotate(-90 200 200)" />
      <circle cx="200" cy="200" r="153" stroke="url(#hero-seal-metal)" strokeWidth="2" />
      <circle cx="200" cy="200" r="151.5" stroke="#fff" strokeWidth=".7" />
      <g fill="#4a7575" fontFamily="var(--font-mono), monospace" fontSize="4" letterSpacing="1" textAnchor="middle" opacity=".72">
        <text x="200" y="47">ZEN · MMXXIII</text>
        <text x="200" y="357">INTELLIGENCE / CAPABILITY</text>
      </g>
      <g className="seal-lightwork__orbit" strokeLinecap="round">
        <circle cx="200" cy="200" r="207" pathLength="100" stroke="#0ca697" strokeOpacity=".13" strokeWidth="10" strokeDasharray="23 77" />
        <circle cx="200" cy="200" r="207" pathLength="100" stroke="url(#hero-seal-spectrum)" strokeWidth="3.5" strokeDasharray="23 77" />
        <circle cx="407" cy="200" r="4" fill="#effff8" stroke="#087a79" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="198" pathLength="100" stroke="#b57d32" strokeOpacity=".75" strokeWidth="2" strokeDasharray="10 90" transform="rotate(180 200 200)" />
      </g>
      <g className="seal-lightwork__photons" strokeLinecap="round">
        <circle className="seal-photon seal-photon--a" cx="200" cy="200" r="207" pathLength="100" stroke="#eafff4" strokeWidth="2" strokeDasharray=".8 2 2.4 3 1.2 90.6" />
        <circle className="seal-photon seal-photon--b" cx="200" cy="200" r="173" pathLength="100" stroke="#0ca99a" strokeWidth="2.4" strokeDasharray="1.4 2 3 93.6" />
        <circle className="seal-photon seal-photon--c" cx="200" cy="200" r="198" pathLength="100" stroke="#be9143" strokeWidth="1.6" strokeDasharray="1.2 2 2.8 94" />
      </g>
      <g className="seal-lightwork__counter" strokeLinecap="round">
        <circle cx="200" cy="200" r="173" pathLength="100" stroke="#128f88" strokeOpacity=".14" strokeWidth="8" strokeDasharray="18 82" />
        <circle cx="200" cy="200" r="173" pathLength="100" stroke="url(#hero-seal-spectrum)" strokeWidth="2.5" strokeDasharray="18 82" />
        <circle cx="200" cy="200" r="180" pathLength="100" stroke="#fff" strokeWidth="3" strokeDasharray="7 93" transform="rotate(120 200 200)" />
      </g>
    </svg>
  );
}
