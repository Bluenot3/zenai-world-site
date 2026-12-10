"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import BrandMark from "./components/zen/BrandMark";
import ComputeModule from "./compute-module";
import { subscribeMediaChange } from "../lib/browser-lifecycle";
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

function WorkflowScene({ id, example }: { id: string; example: typeof WORKFLOW_EXAMPLES[number] }) {
  return <svg className={styles.workflowScene} viewBox="0 0 660 300" fill="none" aria-hidden="true" focusable="false">
    <SceneDefs id={id}/><rect width="660" height="300" fill={`url(#${id}-grid)`}/><ellipse cx="337" cy="171" rx="232" ry="126" fill={`url(#${id}-aura)`}/>
    <g className={styles.traces} stroke={`url(#${id}-edge)`} strokeWidth="1.3"><path d="M139 78H211Q234 78 234 102V145H280"/><path d="M145 156H280"/><path d="M139 234H211Q234 234 234 208V167H280"/><path d="M380 155H419Q438 155 438 136V102H491"/><path d="M380 163H416Q438 163 438 188V221H493"/></g>
    <g className={styles.flowSignals} stroke="#b3f1db" strokeWidth="2.5" pathLength="100"><path d="M139 78H211Q234 78 234 102V145H280" pathLength="100"/><path d="M145 156H280" pathLength="100"/><path d="M139 234H211Q234 234 234 208V167H280" pathLength="100"/><path d="M380 155H419Q438 155 438 136V102H491" pathLength="100"/><path d="M380 163H416Q438 163 438 188V221H493" pathLength="100"/></g>
    {[50,128,206].map((y,i)=><g key={y} className={styles.input} style={{animationDelay:`${i*-.8}s`}}><rect x="32" y={y+5} width="112" height="52" rx="8" fill="#041b24" stroke="#91d6c552"/><rect x="28" y={y} width="112" height="52" rx="8" fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`} strokeOpacity=".55"/><rect x="41" y={y+14} width="22" height="22" rx="5" fill="#9de7d515" stroke="#9de7d553"/><path d={`M77 ${y+18}h46m-46 9h30m-30 9h39`} stroke="#bedad0" strokeOpacity=".5"/><path d={`m47 ${y+25} 4 4 7-9`} stroke="#d1e7bd"/></g>)}
    <g className={styles.coreOrbit} stroke={`url(#${id}-edge)`}><ellipse cx="330" cy="158" rx="80" ry="58" strokeOpacity=".16"/><ellipse cx="330" cy="158" rx="96" ry="75" strokeOpacity=".35" strokeDasharray="4 11"/></g>
    <g className={styles.core}><path d="m330 86 56 33v68l-56 33-56-33v-68Z" fill="#071d28" stroke={`url(#${id}-edge)`}/><path d="m330 93 50 29-50 29-50-29Z" fill={`url(#${id}-glass)`}/><path d="m280 122 50 29v61l-50-29Zm100 0-50 29v61l50-29Z" fill={`url(#${id}-glass)`} stroke="#b6d9d530"/><image href="/media/zen-brand-logo-white-96.webp" x="305" y="127" width="50" height="50"/><path d="m302 195 28 16 28-16" stroke="#b4e6d680"/></g>
    <image href="/media/holiday/evergreen-garland.webp" x="266" y="169" width="128" height="43"/>
    <g className={styles.output}>
      <rect x="497" y="52" width="136" height="93" rx="8" fill="#041b24" stroke="#7dc6be50"/><rect x="488" y="45" width="136" height="93" rx="8" fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`}/><path d="M505 66h81m-81 13h99m-99 13h64" stroke="#b0d4d0" strokeOpacity=".7"/><path d="M505 119h38" stroke="#e7d09d" strokeWidth="3"/><text x="504" y="32" fill="#b6d8d0" fontSize="10" letterSpacing="1.8">HUMAN REVIEW</text>
      <rect x="488" y="188" width="136" height="66" rx="8" fill="#09262e" stroke={`url(#${id}-edge)`} strokeOpacity=".7"/><circle cx="514" cy="220" r="11" fill="#ade0c015" stroke="#ade0c060"/><path d="m509 220 4 4 7-8" stroke="#cce7bd"/><text x="536" y="214" fill="#dce9dc" fontSize="11">{example.artifact.split(" ").slice(0,-1).join(" ")}<tspan x="536" dy="15">{example.artifact.split(" ").at(-1)}</tspan></text>
    </g>
    <path d="M20 18V8h16m588 0h16v10M20 282v10h16m588 0h16v-10" stroke="#d3c291" strokeOpacity=".4"/>
  </svg>;
}

function ScanScene({ id }: {id:string}) {
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true"><SceneDefs id={id}/><ellipse cx="180" cy="127" rx="154" ry="59" fill={`url(#${id}-aura)`}/><g transform="translate(180 91) scale(1 .58) rotate(-30)"><path d="M-110-75H80V-22h42V75H-110Z" fill="#061923" stroke={`url(#${id}-edge)`} strokeWidth="1.5"/><path d="M-110-86H80V-33h42V64H-110Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-edge)`}/><path d="M-20-86v65H-110m90 0H80m-20 0v85M-110-86v11M80-86v11M122 64v11M-110 64v11" stroke="#a3cecc" strokeOpacity=".6"/><rect x="-91" y="-67" width="49" height="29" rx="4" stroke="#bddbcc"/><rect x="-92" y="-3" width="42" height="48" rx="5" fill="#9adac710" stroke="#9adac770"/><circle cx="22" cy="24" r="20" stroke="#cfc29670"/><path className={styles.scanPlane} d="M-116 3H128V14H-116Z" fill="#8af3d5" fillOpacity=".35"/></g><g stroke="#bedaca80"><path d="M36 47V27h25m239 0h24v20M36 150v19h25m239 0h24v-19"/><path d="M84 159h188" strokeDasharray="3 7"/></g><circle cx="180" cy="103" r="50" stroke="#9ce8ce" strokeOpacity=".2" strokeDasharray="2 8"/></svg>;
}

function FundraisingScene({ id }: {id:string}) {
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true"><SceneDefs id={id}/><rect width="360" height="190" fill={`url(#${id}-grid)`}/><g className={styles.receiptBack}><rect x="39" y="46" width="90" height="117" rx="7" fill="#0c2730" stroke="#8bc9bd55" transform="rotate(-11 84 104)"/><path d="M59 72h47m-47 13h33m-33 14h41m-41 25h47m-47 10h24" stroke="#b8d4c36b"/></g><path d="M105 98H255" stroke="#c7dbd060" strokeDasharray="3 7"/><g className={styles.receipt}><rect x="125" y="22" width="112" height="143" rx="8" fill="#08272f" stroke={`url(#${id}-edge)`}/><rect x="136" y="32" width="90" height="33" rx="4" fill={`url(#${id}-glass)`}/><path d="M149 48h64m-70 37h76m-76 12h50m-50 11h67m-67 32h39" stroke="#bddbd0" strokeOpacity=".7"/><circle cx="209" cy="140" r="11" stroke="#b6deb8"/><path d="m204 140 4 4 7-8" stroke="#b6deb8"/></g><g className={styles.receiptFront}><rect x="251" y="66" width="77" height="78" rx="6" fill="#0a2530" stroke="#c2b4e46b"/><path d="M264 82h47m-47 14h47m-47 15h47" stroke="#b9cdda60"/><path d="M265 132v-15m12 15v-24m12 24v-19m12 19V99" stroke="#d8c38d" strokeWidth="3"/></g></svg>;
}

function LearningScene({ id }: {id:string}) {
  return <svg className={styles.learningScene} viewBox="0 0 320 200" fill="none" aria-hidden="true"><SceneDefs id={id}/><ellipse cx="160" cy="130" rx="141" ry="65" fill={`url(#${id}-aura)`}/>{[0,1,2].map(i=><g key={i} className={styles.learningPlate} style={{animationDelay:`${i*-.9}s`}}><path d={`m160 ${29+i*39} 97 32-97 33-97-33Z`} fill="#092934" stroke={`url(#${id}-edge)`} strokeOpacity={.45+i*.18}/><path d={`m63 ${61+i*39} 97 33 97-33v8l-97 33-97-33Z`} fill={`url(#${id}-glass)`} stroke="#a2ccca40"/></g>)}<path d="m134 53 25-8 27 8-27 9Z" stroke="#f2db9c"/><path d="m145 59 14 5 15-5v11l-15 5-14-5Z" fill="#d9dab526" stroke="#d9dab5"/><circle cx="254" cy="35" r="13" fill="#a4dbca10" stroke="#a4dbca70"/><path d="m249 35 4 4 7-8" stroke="#b6e4ca"/></svg>;
}

function EcosystemScene({id}:{id:string}) {
  return <svg className={styles.miniScene} viewBox="0 0 360 190" fill="none" aria-hidden="true"><SceneDefs id={id}/><ellipse cx="180" cy="97" rx="124" ry="78" fill={`url(#${id}-aura)`}/><g className={styles.ecosystemOrbit} stroke={`url(#${id}-edge)`}><ellipse cx="180" cy="95" rx="132" ry="62" strokeOpacity=".4"/><ellipse cx="180" cy="95" rx="93" ry="37" strokeDasharray="4 9" strokeOpacity=".7"/></g><path d="M73 98h71m72 0h71M180 59V27m0 142v-32" stroke="#a1cdc770"/><rect x="147" y="62" width="66" height="66" rx="19" fill="#08252d" stroke={`url(#${id}-edge)`}/><image href="/media/zen-brand-logo-white-96.webp" x="158" y="73" width="44" height="44"/>{[[60,96],[298,96],[180,24],[180,169]].map(([x,y])=><g key={`${x}-${y}`}><circle cx={x} cy={y} r="12" fill="#092a30" stroke="#b6d9c19c"/><circle className={styles.nodeLight} cx={x} cy={y} r="3" fill="#d9d69b"/></g>)}</svg>;
}

export default function ValueBento({buildHref}:{buildHref:string}) {
  const [selected,setSelected]=useState(0);
  const [paused,setPaused]=useState(false);
  const [reduced,setReduced]=useState(false);
  const root=useRef<HTMLElement>(null);
  const prefix=`value-${useId().replace(/[^a-zA-Z0-9]/g,"")}`;
  const example=WORKFLOW_EXAMPLES[selected];
  useEffect(()=>{const query=matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setReduced(query.matches);sync();return subscribeMediaChange(query,sync);},[]);
  return <section ref={root} id="what-zen-delivers" className={styles.section} aria-labelledby="zen-value-title" data-bento-paused={paused||reduced}>
    <div className={styles.register}><span>ZEN AI CO. / SOLUTIONS & SELECTED WORK</span><button type="button" aria-pressed={paused||reduced} disabled={reduced} onClick={()=>setPaused(v=>!v)}>{reduced?"Motion reduced":paused?"Play card animations":"Pause card animations"}<span aria-hidden="true">{paused||reduced?"▷":"Ⅱ"}</span></button></div>
    <header className={styles.intro}><h2 id="zen-value-title">Put AI to work.<br/><em>Start with one workflow.</em></h2><p>Start with a process your team already knows. See what you can connect, build, or teach—and where people should stay in control.</p></header>
    <div className={styles.grid}>
      <article className={`${styles.card} ${styles.workflow}`} data-motion-scope data-optical>
        <div className={styles.cardTop}><span>01 / CONNECT THE WORK</span><span className={styles.artMark} aria-hidden="true">↗</span></div>
        <h3>Make the handoff.<br/><em>Keep the context.</em></h3><p className={styles.lede}>Connect the tools your team already uses, route the next decision, and keep a record of what happens.</p>
        <div className={styles.choices} role="group" aria-label="Explore an example business workflow">{WORKFLOW_EXAMPLES.map((item,i)=><button key={item.id} type="button" aria-pressed={selected===i} onClick={()=>setSelected(i)}>{item.label}</button>)}</div>
        <div className={styles.workflowFigure} data-workflow={example.id}><span className={styles.sceneLabel}>ILLUSTRATIVE WORKFLOW / {example.label.toUpperCase()}</span><WorkflowScene id={`${prefix}-flow`} example={example}/></div>
        <div className={styles.example} aria-live="polite" aria-atomic="true"><h4>{example.title}</h4><ol>{example.steps.map((step,i)=><li key={step}><span>{String(i+1).padStart(2,"0")}</span>{step}</li>)}</ol><p>{example.note}</p></div>
        <Link className={styles.action} href="/contact?topic=business">Discuss your business workflow <span aria-hidden="true">↗</span></Link>
      </article>
      <article className={`${styles.card} ${styles.custom}`} data-motion-scope>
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
            <Link className={styles.textLink} href="/compute-intelligence/method">See how we approach a project ↗</Link>
          </div>
          <ComputeModule id={`${prefix}-compute`} />
        </div>
      </article>
      <article className={`${styles.card} ${styles.learning}`} data-motion-scope data-optical><div className={styles.cardTop}><span>03 / LEARN BY BUILDING</span><span aria-hidden="true">↗</span></div><div className={styles.sideLayout}><div><h3>Real skills.<br/><em>Working projects.</em></h3><p>Across three annual AI Pioneer cycles, learners ages 11–18 built and publicly deployed generative AI applications.</p><div className={styles.proofTags}><span>Three annual cycles</span><span>South African replication</span></div><Link className={styles.textLink} href="/programs">Explore youth &amp; adult programs ↗</Link></div><LearningScene id={`${prefix}-learn`}/></div></article>
      <article className={`${styles.card} ${styles.delivery}`} data-motion-scope data-optical><div className={styles.cardTop}><span>SELECTED DELIVERY / FORWARD MOVERS</span><span aria-hidden="true">↗</span></div><ScanScene id={`${prefix}-scan`}/><h3>A room becomes<br/><em>a quoting workflow.</em></h3><p>A moving-company application built around room scanning and visual input. A practical use of AI, shaped around how the business works.</p><Link className={styles.textLink} href="/about-zen">Explore selected delivery ↗</Link></article>
      <article className={`${styles.card} ${styles.delivery}`} data-motion-scope data-optical><div className={styles.cardTop}><span>SELECTED DELIVERY / POP-UP PASTRIES</span><span aria-hidden="true">↗</span></div><FundraisingScene id={`${prefix}-fund`}/><h3>Fundraising.<br/><em>Connected end to end.</em></h3><p>Fundraiser links, Stripe checkout, and administrative dashboards built and test-validated as one connected flow.</p><Link className={styles.textLink} href="/about-zen">See the business systems record ↗</Link></article>
      <article className={`${styles.card} ${styles.ecosystem}`} data-motion-scope data-optical><div className={styles.cardTop}><span>04 / BUILD · LEARN · PARTNER</span><BrandMark tone="light" size={22}/></div><EcosystemScene id={`${prefix}-eco`}/><h3>A place to build.<br/><em>A way to go further.</em></h3><p>Explore Arsenal for agents, knowledge, and workflows—or bring a learning program to your organization or community.</p><div className={styles.dualAction}><a href={buildHref}>Explore Arsenal ↗</a><Link href="/partners">Partner with ZEN ↗</Link></div></article>
    </div>
    <footer className={styles.footnote}><span>Original illustrations explain workflows and selected delivery. They are not live product activity.</span><Link href="/about-zen">Meet the company behind the work ↗</Link></footer>
  </section>;
}
