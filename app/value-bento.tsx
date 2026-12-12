"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ZenMark } from "./capability-art";
import BrandMark from "./components/zen/BrandMark";
import ComputeModule from "./compute-module";
import { subscribeMediaChange } from "../lib/browser-lifecycle";
import { mountSolutionsSnow } from "../lib/solutions-snow";
import styles from "./value-bento.module.css";

export const WORKFLOW_EXAMPLES = [
  { id: "operations", label: "Operations", title: "From a request to a clear next step.", steps: ["Collect the request", "Organize the context", "Review & approve", "Record the outcome"], note: "Connect intake, review, and follow-up around the tools your team already uses.", artifact: "A clear handoff" },
  { id: "service", label: "Customer service", title: "Give your team the context to respond.", steps: ["Receive an inquiry", "Find relevant knowledge", "Draft a response", "Human review"], note: "Bring customer questions and relevant knowledge together, with a person reviewing the response.", artifact: "A useful response" },
  { id: "people", label: "People & teams", title: "A better handoff for people and information.", steps: ["Receive an application", "Organize information", "Review the checklist", "Team handoff"], note: "Recruiting and background-check workflows are part of ZEN’s documented work with Microsoft 365, Power Automate, and SharePoint.", artifact: "An organized checklist" },
] as const;

function SceneDefs({ id }: {id: string}) {
  return <defs>
    <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9ef5e0"/><stop offset=".48" stopColor="#e9d5a4"/><stop offset="1" stopColor="#ac9aeb"/></linearGradient>
    <linearGradient id={`${id}-glass`} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#9af8e8" stopOpacity=".38"/><stop offset=".5" stopColor="#8b8bdb" stopOpacity=".08"/><stop offset="1" stopColor="#8dd6ca" stopOpacity=".02"/></linearGradient>
    <radialGradient id={`${id}-aura`}><stop stopColor="#48c6bb" stopOpacity=".22"/><stop offset="1" stopColor="#48c6bb" stopOpacity="0"/></radialGradient>
    <pattern id={`${id}-grid`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9cd8d0" strokeOpacity=".07"/><circle r=".8" fill="#b2e7db" fillOpacity=".2"/></pattern>
  </defs>;
}

function EnamelMark({ id, cx, cy, size }: { id: string; cx: number; cy: number; size: number }) {
  return <svg x={cx - size/2} y={cy - size/2} width={size} height={size}>
    <ZenMark id={id} />
  </svg>;
}

const ROUTES = [
  "M139 78H211Q234 78 234 102V145H280",
  "M140 156H280",
  "M139 234H211Q234 234 234 208V167H280",
  "M380 155H419Q438 155 438 136V102H491",
  "M380 163H416Q438 163 438 188V221H493",
];

function WorkflowScene({ id, example }: { id: string; example: typeof WORKFLOW_EXAMPLES[number] }) {
  return <svg className={styles.workflowScene} viewBox="0 0 660 300" fill="none" aria-hidden="true" focusable="false">
    <SceneDefs id={id}/><rect width="660" height="300" fill={`url(#${id}-grid)`}/><ellipse cx="337" cy="171" rx="232" ry="126" fill={`url(#${id}-aura)`}/>
    <g className={styles.traces} stroke={`url(#${id}-edge)`} strokeWidth="1.4">
      {ROUTES.map(d => <path key={d} d={d} />)}
    </g>
    <g className={styles.flowSignals} strokeLinecap="round">
      {ROUTES.map((d,i) => <path key={d} d={d} pathLength="100" stroke={i < 3 ? "#8efbe2" : "#ffe1a2"}
        style={{animationDelay: `${[.18,.72,1.24,3,4.4][i]}s`}} />)}
    </g>
    {[50,128,206].map((y,i)=><g key={y} className={styles.input} style={{animationDelay:`${i*.53}s`}}><rect x="32" y={y+5} width="112" height="52" rx="8" fill="#041b24" stroke="#91d6c552"/><rect x="28" y={y} width="112" height="52" rx="8" fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`} strokeOpacity=".55"/><rect x="41" y={y+14} width="22" height="22" rx="5" fill="#9de7d515" stroke="#9de7d553"/><path d={`M77 ${y+18}h46m-46 9h30m-30 9h39`} stroke="#bedad0" strokeOpacity=".5"/><path d={`m47 ${y+25} 4 4 7-9`} stroke="#d1e7bd"/></g>)}
    <circle className={styles.processPulse} cx="330" cy="155" r="65" stroke="#90f1d9" strokeWidth="1.6" opacity="0" />
    <g className={styles.coreOrbit} stroke={`url(#${id}-edge)`}><ellipse cx="330" cy="158" rx="80" ry="58" strokeOpacity=".16"/><ellipse cx="330" cy="158" rx="96" ry="75" strokeOpacity=".35" strokeDasharray="4 11"/></g>
    <g className={styles.core}><path d="m330 86 56 33v68l-56 33-56-33v-68Z" fill="#071d28" stroke={`url(#${id}-edge)`}/><path d="m330 93 50 29-50 29-50-29Z" fill={`url(#${id}-glass)`}/><path d="m280 122 50 29v61l-50-29Zm100 0-50 29v61l50-29Z" fill={`url(#${id}-glass)`} stroke="#b6d9d530"/><EnamelMark id={`${id}-emblem`} cx={330} cy={147} size={56} /><path d="m302 195 28 16 28-16" stroke="#b4e6d680"/></g>
    <image href="/media/holiday/evergreen-garland.webp" x="266" y="169" width="128" height="43"/>
    <g className={styles.output}>
      <rect x="497" y="52" width="136" height="93" rx="8" fill="#041b24" stroke="#7dc6be50"/><rect x="488" y="45" width="136" height="93" rx="8" fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`}/><path className={styles.writing} d="M505 66h81M505 79h99M505 92h64" pathLength="100" stroke="#c9ede4" strokeWidth="2" /><path d="M505 119h38" stroke="#e7d09d" strokeWidth="3"/><text x="504" y="32" fill="#b6d8d0" fontSize="10" letterSpacing="1.8">HUMAN REVIEW</text>
      <rect x="488" y="188" width="136" height="66" rx="8" fill="#09262e" stroke={`url(#${id}-edge)`} strokeOpacity=".7"/><circle cx="514" cy="220" r="11" fill="#ade0c015" stroke="#ade0c060"/><path className={styles.approval} d="m509 220 4 4 7-8" pathLength="1" stroke="#bcf9d6" strokeWidth="2.5"/><text x="536" y="214" fill="#dce9dc" fontSize="11">{example.artifact.split(" ").slice(0,-1).join(" ")}<tspan x="536" dy="15">{example.artifact.split(" ").at(-1)}</tspan></text>
    </g>
    <path d="M20 18V8h16m588 0h16v10M20 282v10h16m588 0h16v-10" stroke="#d3c291" strokeOpacity=".4"/>
  </svg>;
}

function ScanScene({ id }: { id: string }) {
  const floor = "M-110-86H80V-33h42V64H-110Z";
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true">
    <SceneDefs id={id}/>
    <defs>
      <clipPath id={`${id}-room`}><path d={floor}/></clipPath>
      <linearGradient id={`${id}-laser`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#91ffe6" stopOpacity="0"/><stop offset="1" stopColor="#91ffe6" stopOpacity=".72"/>
      </linearGradient>
    </defs>
    <ellipse cx="180" cy="127" rx="154" ry="59" fill={`url(#${id}-aura)`}/>
    <g transform="translate(178 93) scale(.98 .62) rotate(-30)">
      <path d="M-110-75H80V-22h42V75H-110Z" fill="#061923" stroke={`url(#${id}-edge)`} strokeWidth="1.5"/>
      <path d={floor} fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`} strokeWidth="1.8"/>
      <g clipPath={`url(#${id}-room)`}>
        <rect x="-110" y="-86" width="232" height="150" fill={`url(#${id}-grid)`}/>
        <path d="M-20-86v65H-110m90 0H80m-20 0v85" stroke="#bfe6de" strokeWidth="2"/>
        <g stroke="#b2dbcf" fill="#91ffe617">
          <rect x="-95" y="-72" width="58" height="38" rx="4"/>
          <path d="M-84-70v34m9-35v36"/>
          <path d="M-89-6h41v13h-26v29h-15Z"/>
          <circle cx="9" cy="21" r="22" stroke="#f1d9a3"/>
          <path d="M-1-66h57v18H-1zm78 64h27v48H77z"/>
        </g>
        <g className={styles.scanPlane}>
          <rect x="-110" y="-31" width="233" height="31" fill={`url(#${id}-laser)`}/>
          <path d="M-110 0H123" stroke="#defff3" strokeWidth="2.5"/>
        </g>
      </g>
      <path d="M-110-86v11M80-86v11M122 64v11M-110 64v11" stroke="#a3cecc"/>
      <path className={styles.planLine} d={floor} pathLength="1" stroke="#ffe1a3" strokeWidth="3"/>
    </g>
    <path d="M36 47V27h25m239 0h24v20M36 150v19h25m239 0h24v-19" stroke="#b3dbd3"/>
    <g className={styles.scanDone}>
      <circle cx="300" cy="142" r="16" fill="#103840" stroke="#d6bf88"/>
      <path d="m293 142 5 5 9-11" stroke="#e0f9dc" strokeWidth="2.2"/>
    </g>
  </svg>;
}

function FundraisingScene({ id }: { id: string }) {
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true">
    <SceneDefs id={id}/><rect width="360" height="190" fill={`url(#${id}-grid)`}/>
    <ellipse cx="180" cy="100" rx="164" ry="90" fill={`url(#${id}-aura)`}/>
    <g className={styles.receiptBack}>
      <g transform="rotate(-11 84 104)">
        <rect x="39" y="46" width="90" height="117" rx="7" fill="#0c2730" stroke="#8bc9bd88"/>
        <path d="M54 72h45m-45 13h33m-33 14h41m-41 25h47m-47 10h24" stroke="#b8d4c3a0"/>
      </g>
    </g>
    <path d="M91 98H276" stroke="#c7dbd060" strokeDasharray="3 7"/>
    <circle className={styles.transfer} cx="94" cy="98" r="4" fill="#ffe1a4"/>
    <g className={styles.receipt}>
      <rect x="125" y="22" width="112" height="143" rx="8" fill="#08272f" stroke={`url(#${id}-edge)`}/>
      <rect x="136" y="32" width="90" height="33" rx="4" fill={`url(#${id}-glass)`}/>
      <path d="M149 48h64m-70 92h39" stroke="#d1e9e3" strokeWidth="2"/>
      {[74,52,66].map((length,i) => <path key={length} className={styles.itemLine} pathLength="1"
        style={{animationDelay: `${i * .36}s`}} d={`M143 ${85+i*12}h${length}`} stroke="#bddbd0" strokeWidth="1.7"/>)}
      <g className={styles.stamp}>
        <circle cx="209" cy="140" r="12" fill="#81ebc924" stroke="#b6deb8"/>
        <path d="m203 140 4 4 8-9" stroke="#c8f5d7" strokeWidth="2"/>
      </g>
    </g>
    <g className={styles.receiptFront}>
      <rect x="251" y="66" width="77" height="78" rx="6" fill="#0a2530" stroke="#c2b4e4a1"/>
      <path d="M264 82h47m-47 14h47m-47 15h47" stroke="#b9cdda60"/>
      {[14,24,19,36].map((height,i) => <rect className={styles.bar} key={height} x={263+i*14} y={132-height} width="6"
        height={height} rx="1" fill={i === 3 ? "#ffdda0" : "#90deca"} style={{ animationDelay: `${i * .17}s` }}/>)}
    </g>
  </svg>;
}

function LearningScene({ id }: { id: string }) {
  return <svg className={styles.learningScene} viewBox="0 0 320 248" fill="none" aria-hidden="true">
    <SceneDefs id={id}/>
    <ellipse cx="160" cy="137" rx="146" ry="103" fill={`url(#${id}-aura)`}/>
    <path d="M38 64v108m244-108v108M160 19v213" stroke="#b6e9d563" strokeDasharray="2 7"/>
    {[2,1,0].map(i => <g key={i} className={styles.learningPlate} style={{animationDelay:`${i*.25}s`}}>
      <g transform={`translate(0 ${i * 45})`}>
        <path d="m160 45 106 36-106 37L54 81Z" fill="#092934" stroke={`url(#${id}-edge)`} strokeWidth="1.8"/>
        <path d="m54 81 106 37 106-37v11l-106 37L54 92Z" fill={`url(#${id}-glass)`} stroke="#a2ccca80"/>
        <path d="m160 57 69 24-69 24-69-24Z" stroke="#b3ece157" strokeDasharray="2 4"/>
        {i === 0 && <g className={styles.cap}>
          <path d="m118 72 42-14 42 14-42 16Z" fill="#eed8a529" stroke="#f2db9c" strokeWidth="2"/>
          <path d="m135 79 25 9 25-9v14l-25 9-25-9Z" fill="#d9dab52d" stroke="#ffefc5"/>
          <path d="M199 73v21" stroke="#f2db9c" strokeWidth="2"/>
          <circle cx="199" cy="95" r="3" fill="#f2db9c"/>
        </g>}
      </g>
    </g>)}
    <g className={styles.award}>
      <circle cx="262" cy="36" r="18" fill="#173e42" stroke="#c4eab5" strokeWidth="2"/>
      <path d="m254 36 6 6 10-12" stroke="#e7f8cd" strokeWidth="3"/>
    </g>
  </svg>;
}

function EcosystemScene({ id }: { id: string }) {
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true">
    <SceneDefs id={id}/><ellipse cx="180" cy="97" rx="150" ry="89" fill={`url(#${id}-aura)`}/>
    {[132,92].map((rx,i) => <g key={rx}>
      <ellipse cx="180" cy="95" rx={rx} ry={i ? 38 : 67} stroke={`url(#${id}-edge)`} strokeOpacity=".55" strokeDasharray={i ? "4 6" : undefined}/>
      <ellipse className={styles.orbit} cx="180" cy="95" rx={rx} ry={i ? 38 : 67} pathLength="100"
        stroke={i ? "#ffe0a4" : "#a5f8de"} strokeLinecap="round" strokeWidth="3" style={{animationDirection:i ? "reverse" : "normal",animationDuration:i ? "6s" : "9s"}}/>
    </g>)}
    <path d="M48 95h264M180 28v134" stroke="#a1cdc780" strokeDasharray="2 5"/>
    <EnamelMark id={`${id}-emblem`} cx={180} cy={95} size={68}/>
    {[[312,95],[180,162],[48,95],[180,28]].map(([x,y],i) => <g key={x+y}>
      <circle className={styles.ripple} cx={x} cy={y} r="11" fill="none" stroke="#aff2db" opacity="0" style={{animationDelay:`${i * 2.25}s`}}/>
      <circle cx={x} cy={y} r="12" fill="#092a30" stroke="#b6d9c1"/>
      <circle className={styles.nodeLight} cx={x} cy={y} r="4" fill="#f1d799" style={{animationDelay:`${i * 2.25}s`}}/>
    </g>)}
  </svg>;
}

export default function ValueBento({buildHref}:{buildHref:string}) {
  const [selected,setSelected]=useState(0);
  const [paused,setPaused]=useState(false);
  const [reduced,setReduced]=useState(false);
  const snow = useRef<HTMLDivElement>(null);
  const prefix=`value-${useId().replace(/[^a-zA-Z0-9]/g,"")}`;
  const example=WORKFLOW_EXAMPLES[selected];
  useEffect(()=>{const query=matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(query.matches);sync();return subscribeMediaChange(query,sync);},[]);
  useEffect(() => {
    if (!reduced && snow.current) return mountSolutionsSnow(snow.current);
  }, [reduced]);
  return <section id="what-zen-delivers" className={styles.section} aria-labelledby="zen-value-title" data-bento-paused={paused||reduced}>
    <div ref={snow} className={styles.snow} aria-hidden="true" hidden><span hidden /></div>
    <div className={styles.register}><span>ZEN AI CO. / SOLUTIONS & SELECTED WORK</span><button type="button" aria-pressed={paused||reduced} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{reduced?"Motion reduced":paused?"Play animations":"Pause animations"}<span aria-hidden="true">{paused||reduced?"▷":"Ⅱ"}</span></button></div>
    <header className={styles.intro}><h2 id="zen-value-title">Put AI to work.<br/><em>Start with one workflow.</em></h2><p>Start with a process your team already knows. See what you can connect, build, or teach—and where people should stay in control.</p></header>
    <div className={styles.grid}>
      <article className={`${styles.card} ${styles.workflow}`} data-motion-scope data-optical>
        <div className={styles.cardTop}><span>01 / CONNECT THE WORK</span><span className={styles.artMark} aria-hidden="true">↗</span></div>
        <h3>Make the handoff.<br/><em>Keep the context.</em></h3><p className={styles.lede}>Connect the tools your team already uses, route the next decision, and keep a record of what happens.</p>
        <div className={styles.choices} role="group" aria-label="Explore an example business workflow">{WORKFLOW_EXAMPLES.map((item,i)=><button key={item.id} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.label}</button>)}</div>
        <div className={styles.workflowFigure} data-workflow={example.id}><span className={styles.sceneLabel}>ILLUSTRATIVE WORKFLOW / {example.label.toUpperCase()}</span><WorkflowScene key={example.id} id={`${prefix}-flow`} example={example}/></div>
        <div className={styles.example} aria-live="polite" aria-atomic="true"><h4>{example.title}</h4><ol key={example.id}>{example.steps.map((step,i)=><li key={step} style={{animationDelay:`${i*1.8}s`}}><span>{String(i+1).padStart(2,"0")}</span>{step}</li>)}</ol><p>{example.note}</p></div>
        <Link className={styles.action} href="/business-solutions">Explore business solutions</Link>
      </article>
      <article className={`${styles.card} ${styles.custom}`} data-motion-scope data-optical>
        <div className={styles.cardTop}>
          <span>02 / BUILD SOMETHING USEFUL</span>
          <svg className={styles.computeMark} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M8 12h8m-4-4v8" stroke="currentColor" />
            <path d="m12 9 3 3-3 3-3-3z" stroke="currentColor" />
          </svg>
        </div>
        <div className={styles.computeLayout}>
          <div className={styles.computeCopy}>
            <h3>Your operation.<br/><em>Your own AI tools.</em></h3>
            <p>From a quoting application to a connected team workflow, we build around a specific business need.</p>
            <Link className={styles.textLink} href="/business-solutions#custom-apps">Explore custom applications</Link>
          </div>
          <ComputeModule id={`${prefix}-compute`} />
        </div>
      </article>
      <article className={`${styles.card} ${styles.learning}`} data-motion-scope data-optical><div className={styles.cardTop}><span>03 / LEARN BY BUILDING</span><span aria-hidden="true">↗</span></div><div className={styles.sideLayout}><div><h3>Real skills.<br/><em>Working projects.</em></h3><p>Across three annual AI Pioneer cycles, learners ages 11–18 built and publicly deployed generative AI applications.</p><div className={styles.proofTags}><span>Three annual cycles</span><span>South African replication</span></div><Link className={styles.textLink} href="/programs">Explore youth &amp; adult programs ↗</Link></div><LearningScene id={`${prefix}-learn`}/></div></article>
      <article className={`${styles.card} ${styles.delivery}`} data-motion-scope data-optical><div className={styles.cardTop}><span>SELECTED DELIVERY / FORWARD MOVERS</span><span aria-hidden="true">↗</span></div><ScanScene id={`${prefix}-scan`}/><h3>A room becomes<br/><em>a quoting workflow.</em></h3><p>A moving-company application built around room scanning and visual input. A practical use of AI, shaped around how the business works.</p><Link className={styles.textLink} href="/business-solutions#custom-apps">Explore quoting tools</Link></article>
      <article className={`${styles.card} ${styles.delivery}`} data-motion-scope data-optical><div className={styles.cardTop}><span>SELECTED DELIVERY / POP-UP PASTRIES</span><span aria-hidden="true">↗</span></div><FundraisingScene id={`${prefix}-fund`}/><h3>Fundraising.<br/><em>Connected end to end.</em></h3><p>Fundraiser links, Stripe checkout, and administrative dashboards built and test-validated as one connected flow.</p><Link className={styles.textLink} href="/business-solutions#integrations">Explore systems integration</Link></article>
      <article className={`${styles.card} ${styles.ecosystem}`} data-motion-scope data-optical><div className={styles.cardTop}><span>04 / BUILD · LEARN · PARTNER</span><BrandMark tone="light" size={22}/></div><EcosystemScene id={`${prefix}-eco`}/><h3>A place to build.<br/><em>A way to go further.</em></h3><p>Explore Arsenal for agents, knowledge, and workflows—or bring a learning program to your organization or community.</p><div className={styles.dualAction}><a href={buildHref}>Explore Arsenal ↗</a><Link href="/partners">Partner with ZEN ↗</Link></div></article>
    </div>
    <footer className={styles.footnote}><span>Original illustrations explain workflows and selected delivery. They are not live product activity.</span><Link href="/about-zen">Meet the company behind the work ↗</Link></footer>
  </section>;
}
