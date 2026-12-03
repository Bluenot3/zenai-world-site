import styles from "./presidential-recognition.module.css";

// Shared curves keep the thirteen ribbons joined, like one continuous textile.
const boundary = (y: number) => `M-160 ${y} C200 ${y - 135} 510 ${y + 175} 850 ${y + 55} S1390 ${y - 165} 1760 ${y - 95}`;
const ribbon = (y: number) => `${boundary(y)} L1760 ${y + 13} C1390 ${y - 57} 1190 ${y + 43} 850 ${y + 163} C510 ${y + 283} 200 ${y - 27} -160 ${y + 108}Z`;

export default function PresidentialFlag() {
  return (
    <div className={styles.flagBackground} aria-hidden="true">
      <div className={styles.flagFabric}>
        <svg className={styles.flagCloth} viewBox="0 0 1600 1100" preserveAspectRatio="none" fill="none" focusable="false">
          <defs>
            <linearGradient id="presidential-crimson" x1="0" y1="0" x2="1600" y2="320" gradientUnits="userSpaceOnUse">
              <stop stopColor="#351b32" /><stop offset=".2" stopColor="#773045" /><stop offset=".37" stopColor="#301b2b" /><stop offset=".56" stopColor="#ad4f5c" /><stop offset=".66" stopColor="#7a3449" /><stop offset=".8" stopColor="#331c32" /><stop offset="1" stopColor="#9c4351" />
            </linearGradient>
            <linearGradient id="presidential-ivory" x1="0" y1="0" x2="1600" y2="320" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4b5a72" /><stop offset=".2" stopColor="#adaeac" /><stop offset=".37" stopColor="#4b556a" /><stop offset=".56" stopColor="#e6ddc6" /><stop offset=".66" stopColor="#a3a5ac" /><stop offset=".8" stopColor="#4a536b" /><stop offset="1" stopColor="#ccc7b7" />
            </linearGradient>
            <linearGradient id="presidential-selvedge"><stop stopColor="#dfc992" stopOpacity="0" /><stop offset=".42" stopColor="#dfc992" stopOpacity=".12" /><stop offset=".59" stopColor="#fff0ce" stopOpacity=".55" /><stop offset="1" stopColor="#dfc992" stopOpacity=".06" /></linearGradient>
            <linearGradient id="presidential-folds" x1="0" y1="0" x2="1600" y2="240" gradientUnits="userSpaceOnUse">
              <stop stopColor="#010916" stopOpacity=".35" /><stop offset=".19" stopColor="#010916" stopOpacity="0" /><stop offset=".34" stopColor="#010916" stopOpacity=".62" /><stop offset=".54" stopColor="#fff2d9" stopOpacity=".1" /><stop offset=".64" stopColor="#010916" stopOpacity="0" /><stop offset=".79" stopColor="#010916" stopOpacity=".6" /><stop offset="1" stopColor="#010916" stopOpacity=".12" />
            </linearGradient>
          </defs>
          {Array.from({ length: 13 }, (_, i) => {
            const y = -100 + i * 108;
            return <g key={i} data-flag-stripe>
              <path d={ribbon(y)} fill={`url(#presidential-${i % 2 === 0 ? "crimson" : "ivory"})`} />
              <path d={boundary(y + 1)} stroke="url(#presidential-selvedge)" strokeWidth="1.1" />
              <path d={boundary(y + 5)} stroke="#080f24" strokeOpacity=".25" strokeWidth="2" />
            </g>;
          })}
          <path d="M0 0H1600V1100H0Z" fill="url(#presidential-folds)" />
        </svg>
        <svg className={styles.flagCanton} viewBox="0 0 700 620" fill="none" focusable="false">
          <defs>
            <linearGradient id="presidential-navy" x1="80" y1="0" x2="650" y2="580" gradientUnits="userSpaceOnUse"><stop stopColor="#112b4c" /><stop offset=".5" stopColor="#0c1d38" /><stop offset="1" stopColor="#070f22" /></linearGradient>
            <linearGradient id="presidential-star-metal" x1="-8" y1="-10" x2="7" y2="10" gradientUnits="userSpaceOnUse"><stop stopColor="#f5eddb" /><stop offset=".4" stopColor="#d9cda9" /><stop offset=".55" stopColor="#8991a5" /><stop offset="1" stopColor="#d4bd8b" /></linearGradient>
            <radialGradient id="presidential-canton-fade" cx=".16" cy=".16" r=".84"><stop offset=".48" stopColor="white" /><stop offset="1" stopColor="black" /></radialGradient>
            <mask id="presidential-canton-mask"><path d="M0 0H700V620H0Z" fill="url(#presidential-canton-fade)" /></mask>
            <path id="presidential-star" d="M0-10 2.35-3.24 9.51-3.09 3.8 1.24 5.88 8.09 0 4-5.88 8.09-3.8 1.24-9.51-3.09-2.35-3.24Z" />
          </defs>
          <g mask="url(#presidential-canton-mask)">
            <path d="M0 0H700V620H0Z" fill="url(#presidential-navy)" />
            {Array.from({ length: 9 }, (_, row) => Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => {
              const x = 62 + col * 100 + (row % 2 ? 50 : 0);
              const y = 64 + row * 53 + Math.sin(col * .8) * 16;
              return <g key={`${row}-${col}`} transform={`translate(${x} ${y})`} data-flag-star>
                <use href="#presidential-star" transform="translate(0 1.5)" fill="#02091a" />
                <use href="#presidential-star" fill="url(#presidential-star-metal)" fillOpacity={.46 + (col % 3) * .13} />
                <path d="M0-10 0 4 9.51-3.09M0 4-9.51-3.09" stroke="#fff7e3" strokeOpacity=".22" strokeWidth=".6" />
              </g>;
            }))}
          </g>
        </svg>
        <div className={styles.flagLight} />
      </div>
      <div className={styles.flagVeil} />
    </div>
  );
}
