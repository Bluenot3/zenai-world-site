"use client";

import { useEffect, useId, useRef } from "react";
import styles from "./compute-network.module.css";

const stages = [
  { code: "01", title: "Stranded compute", detail: "Capacity exists. Power, demand, or workload fit can keep it from useful work.", tone: "dormant" },
  { code: "02", title: "Infrastructure intelligence", detail: "Establish the baseline. Map constraints, economics, and practical options.", tone: "intelligence" },
  { code: "03", title: "Productive capacity", detail: "Match approved workloads with suitable capacity and operating requirements.", tone: "productive" },
  { code: "04", title: "Measurable value", detail: "Compare the result with verified cost, quality, and reliability baselines.", tone: "value" },
] as const;

type SceneKind = typeof stages[number]["tone"];

function Rack({ x, y, active = false, id }: { x: number; y: number; active?: boolean; id: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 11 25 0l53 9-25 13Z" fill={`url(#${id}-metal)`} stroke="#a5b4bf" strokeOpacity=".55" strokeWidth=".7" />
    <path d="m53 22 25-13v85l-25 14Z" fill="#101d27" stroke="#a5b4bf" strokeOpacity=".4" strokeWidth=".7" />
    <path d="M0 11 53 22v86L0 96Z" fill={`url(#${id}-face)`} stroke="#c3ced2" strokeOpacity=".5" strokeWidth=".8" />
    {[0, 1, 2, 3].map(row => <g key={row} transform={`translate(5 ${22 + row * 19})`}>
      <path d="m0 0 42 8v11L0 11Z" fill={active ? "#1c3034" : "#151d25"} stroke={active ? "#b9b18b" : "#6c7a85"} strokeOpacity={active ? ".65" : ".32"} strokeWidth=".55" />
      <path d="m6 4 18 3.5M6 7l18 3.5" stroke="#7a8c98" strokeOpacity=".55" strokeWidth=".6" />
      <circle cx="35" cy="10" r="1.3" fill={active ? "#e2c994" : "#536575"} />
    </g>)}
    <path d="m58 27 13-7v62l-13 8Z" fill="#5e809113" stroke="#8ca9b2" strokeOpacity=".22" strokeWidth=".6" />
    <path d="M3 14v79m47-69v79" stroke="#f1f3ee" strokeOpacity=".12" strokeWidth=".5" />
  </g>;
}

function Scene({ kind, id }: { kind: SceneKind; id: string }) {
  return <svg className={styles.scene} viewBox="0 0 260 245" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-metal`} x1="20" y1="0" x2="80" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#c8d0d1" /><stop offset=".22" stopColor="#6d7d88" /><stop offset=".46" stopColor="#253341" /><stop offset=".7" stopColor="#95a7ad" /><stop offset="1" stopColor="#3a4c58" /></linearGradient>
      <linearGradient id={`${id}-face`} x1="0" y1="0" x2="58" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#34434e" /><stop offset=".48" stopColor="#14212e" /><stop offset="1" stopColor="#0d151f" /></linearGradient>
      <linearGradient id={`${id}-gold`} x1="44" y1="30" x2="216" y2="210" gradientUnits="userSpaceOnUse"><stop stopColor="#746544" /><stop offset=".28" stopColor="#cfba88" /><stop offset=".49" stopColor="#f7e5b3" /><stop offset=".66" stopColor="#b59d6a" /><stop offset="1" stopColor="#625636" /></linearGradient>
      <linearGradient id={`${id}-glass`} x1="65" y1="30" x2="198" y2="180" gradientUnits="userSpaceOnUse"><stop stopColor="#cadce7" stopOpacity=".16" /><stop offset=".5" stopColor="#6b96a8" stopOpacity=".025" /><stop offset="1" stopColor="#c1bcad" stopOpacity=".12" /></linearGradient>
      <radialGradient id={`${id}-ground`}><stop stopColor="#b5c9ce" stopOpacity=".11" /><stop offset="1" stopColor="#b5c9ce" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx="130" cy="202" rx="118" ry="34" fill={`url(#${id}-ground)`} />
    <g stroke="#8ba2af" strokeOpacity=".12" strokeWidth=".6">
      <path d="m12 188 108-54 128 45-111 57Z" />
      <path d="m37 176 128 45M64 162l128 45M92 148l128 45M41 198l111-55M74 210l110-56M107 222l111-56" />
    </g>
    {kind === "dormant" ? <>
      <Rack x={80} y={62} id={id} />
      <Rack x={38} y={96} id={id} />
      <Rack x={126} y={101} id={id} />
      <path d="M17 184h21l20 9h34m69 4h36l22-12h24" stroke="#8d9ba5" strokeOpacity=".4" strokeWidth="1" />
      <path d="M92 190v7m4-7v7m60-3v7m4-7v7" stroke="#acb9bf" strokeOpacity=".6" strokeWidth="1.3" />
      <path d="m111 190-4 8h8l-4 8" stroke="#8d9ba5" strokeOpacity=".7" strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M123 32v12m-6-6h12" stroke="#627383" strokeOpacity=".55" strokeWidth=".8" />
    </> : kind === "intelligence" ? <>
      <g stroke={`url(#${id}-gold)`} strokeWidth=".8" opacity=".46">
        <ellipse cx="130" cy="126" rx="98" ry="47" transform="rotate(-28 130 126)" />
        <ellipse cx="130" cy="126" rx="98" ry="47" transform="rotate(28 130 126)" />
        <path d="M22 174h24l18-11h29m73-63h28l20-13h25M21 91h22l19 11h29m78 60h26l21 11h23" />
      </g>
      <path className={styles.orbitSignal} d="M47 161c29 20 96 3 146-38 26-22 42-44 30-58" stroke="#e6d3a3" strokeWidth="1.5" strokeLinecap="round" />
      <path d="m130 38 57 32v105l-57 33-57-33V70Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-gold)`} strokeWidth="1.25" />
      <path d="m73 70 57 34 57-34M130 104v104" stroke={`url(#${id}-gold)`} strokeWidth=".85" />
      <path d="m130 53 44 25v89l-44 25-44-25V78Z" stroke="#c8d6dc" strokeOpacity=".25" strokeWidth=".5" />
      <path d="m130 87 29 17v42l-29 17-29-17v-42Z" fill="#172b36" stroke="#b7c7ca" strokeOpacity=".7" strokeWidth="1" />
      <path d="m101 104 29 17 29-17m-29 17v42" stroke="#e0d0aa" strokeOpacity=".8" />
      <path d="M125 125h10m-5-5v10" stroke="#e4d1a0" strokeWidth="1.2" />
      {[[22,91],[239,87],[22,174],[239,173]].map(([x,y]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="4.2" fill="#10202b" stroke="#b7a576" strokeOpacity=".8" strokeWidth=".8" /><circle cx={x} cy={y} r="1.1" fill="#e0d0a5" /></g>)}
    </> : kind === "productive" ? <>
      <path d="M21 208h50l25-14h63l22 12h58" stroke="#bfae83" strokeOpacity=".65" strokeWidth="1.1" />
      <path d="M71 208v-20m58 6v-15m52 27v-19" stroke="#d9c59a" strokeOpacity=".55" strokeWidth=".8" />
      <Rack x={47} y={82} active id={id} />
      <Rack x={132} y={79} active id={id} />
      <path d="M72 77V56l56-24 56 25v19" stroke={`url(#${id}-gold)`} strokeWidth="1.2" />
      <path className={styles.routeSignal} d="M21 208h50l25-14h63l22 12h58M72 77V56l56-24 56 25v19" stroke="#ead5a6" strokeWidth="1.5" strokeLinecap="round" />
      <path d="m128 22 11 6v13l-11 7-11-7V28Z" fill="#172b32" stroke="#dcc898" strokeWidth=".9" />
      <path d="m125 30-2 5h5l-2 6 7-9h-5l2-5" stroke="#f0dfb7" strokeWidth=".8" strokeLinejoin="round" />
    </> : <>
      <path d="m61 60 111-17 34 26v130L94 216l-33-25Z" fill="#0c1721" stroke="#869aa4" strokeOpacity=".4" />
      <path d="m73 47 112-17 23 18v132L96 197l-23-18Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-gold)`} strokeWidth="1" />
      <path d="M96 65 208 48M96 65v132M73 47l23 18" stroke="#afc1c8" strokeOpacity=".55" strokeWidth=".7" />
      <path d="m111 82 71-10m-71 19 53-8m-53 61 71-10m-71 19 46-7" stroke="#9eb0b7" strokeOpacity=".5" strokeWidth="1.2" />
      <path d="m111 163 28-4m7-1 36-5" stroke="#ddc794" strokeWidth="1.1" />
      <circle cx="153" cy="115" r="20" fill="#142b32" stroke={`url(#${id}-gold)`} strokeWidth="1" />
      <circle cx="153" cy="115" r="16" stroke="#c7b58a" strokeOpacity=".35" strokeWidth=".5" />
      <path d="m145 115 5 5 12-12" stroke="#ead6aa" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path className={styles.evidenceSignal} d="m111 163 28-4m7-1 36-5" stroke="#fff0c9" strokeWidth="1.6" />
      <path d="M38 202h23m143-2h27" stroke="#a4b6bd" strokeOpacity=".5" />
      <circle cx="31" cy="202" r="4.5" fill="#0d1b25" stroke="#bbab82" strokeWidth=".8" />
      <path d="m29 202 2 2 3-4" stroke="#d8c69a" strokeWidth=".7" />
    </>}
    <path d="M13 37V25h12m210 0h12v12M13 211v12h12m210 0h12v-12" stroke="#9dafb6" strokeOpacity=".3" strokeWidth=".65" />
  </svg>;
}

export default function ComputeNetwork() {
  const ref = useRef<HTMLElement>(null);
  const id = `compute-model-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let visible = false;
    const update = () => { host.dataset.running = String(visible && !document.hidden); };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      update();
    }, { rootMargin: "100px 0px", threshold: .01 });
    if (observer) observer.observe(host); else { visible = true; update(); }
    document.addEventListener("visibilitychange", update);
    return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  return <figure ref={ref} className={styles.model} data-running="false" aria-labelledby={`${id}-title`}>
    <figcaption className={styles.caption}>
      <div><span className={styles.kicker}>ZEN / Compute intelligence</span><strong id={`${id}-title`}>From constrained assets to useful work.</strong></div>
      <span className={styles.disclosure}>Conceptual operating model</span>
    </figcaption>
    <ol className={styles.stages}>
      {stages.map((stage, index) => <li key={stage.code} className={styles.stage} data-stage={stage.tone}>
        <div className={styles.artwork}><Scene kind={stage.tone} id={`${id}-${stage.code}`} /></div>
        <div className={styles.stageCopy}><span className={styles.number}>{stage.code} <span aria-hidden="true">/</span></span><h3>{stage.title}</h3><p>{stage.detail}</p></div>
        {index < stages.length - 1 ? <span className={styles.connector} aria-hidden="true"><svg viewBox="0 0 42 16" fill="none"><path d="M1 8h37m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1" /><path className={styles.connectorSignal} d="M1 8h37" stroke="#ead8ae" strokeWidth="1.5" /></svg></span> : null}
      </li>)}
    </ol>
    <div className={styles.footnote}><span>Constraint → Analysis → Approved action → Verified outcome</span><p>A framework for assessment, not live infrastructure telemetry or a forecast of savings.</p></div>
  </figure>;
}
