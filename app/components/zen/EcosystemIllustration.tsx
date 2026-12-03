import { useId } from "react";
import chapterCss from "./ecosystem-illustration.css?inline";
const styles = {"caption": "zen-plate-caption", "compact": "zen-plate-compact", "drawing": "zen-plate-drawing", "header": "zen-plate-header", "intro": "zen-plate-intro", "plate": "zen-plate-plate", "stages": "zen-plate-stages"} as const;

export type EcosystemIllustrationVariant = "ecosystem" | "learning" | "evidence" | "recovery" | "infrastructure" | "method";
type VariantContent = { serial: string; title: string; description: string; stages: readonly [string, string][] };
const CONTENT: Record<EcosystemIllustrationVariant, VariantContent> = {
  ecosystem: {
    serial: "ZEN / ECOSYSTEM ARCHITECTURE",
    title: "One mission. Connected forms of capability.",
    description: "Public understanding, protected work, and a record that can be examined.",
    stages: [["Programs", "Build understanding through practical learning."], ["Publishing", "Make ideas, methods, and context accessible."], ["Arsenal", "Continue into protected accounts and workspaces."], ["Evidence", "Retain the artifacts and sources behind the work."]],
  },
  learning: {
    serial: "ZEN / LEARNING ARCHITECTURE",
    title: "Knowledge becomes something you can use.",
    description: "An educational model: understand the system, build with it, and keep the evidence.",
    stages: [["Understand", "Connect foundational concepts with responsible use."], ["Build", "Apply the concepts to a practical, scoped project."], ["Retain evidence", "Keep the artifact, explain the decisions, review the result."]],
  },
  evidence: {
    serial: "ZEN / EVIDENCE ARCHITECTURE",
    title: "The record should remain inspectable.",
    description: "Keep the original artifact, its provenance, and the basis for independent review connected.",
    stages: [["Original artifact", "Preserve the work and its source context."], ["Provenance", "Keep dates, attribution, and supporting records together."], ["Independent review", "Make the source available for examination."]],
  },
  recovery: {
    serial: "ZEN / OPERATING ECONOMICS",
    title: "Follow the workload. Find the right question.",
    description: "A conceptual assessment of workload fit and operating cost; no measured savings are depicted.",
    stages: [["Establish the baseline", "Understand spend, successful tasks, and operating requirements."], ["Compare the options", "Examine routing, utilization, quality, latency, and switching effort."], ["Measure the change", "Evaluate approved changes against the verified baseline."]],
  },
  infrastructure: {
    serial: "ZEN / INFRASTRUCTURE INTELLIGENCE",
    title: "Installed hardware is not the same as useful capacity.",
    description: "Conceptual asset categories. No available inventory, facility, or power supply is represented.",
    stages: [["Identify the status", "Distinguish plans, installed hardware, and operational capacity."], ["Understand constraints", "Examine power, deployment, access, connectivity, and demand."], ["Test commercial fit", "Research feasible next steps before any commitment."]],
  },
  method: {
    serial: "ZEN / ASSESSMENT METHOD",
    title: "Evidence before the next commitment.",
    description: "A decision framework for professional work, from the first question to a reviewed result.",
    stages: [["Inspect", "Define the question and examine approved evidence."], ["Model", "Compare realistic options and their tradeoffs."], ["Agree", "Confirm scope, responsibilities, and required approvals."], ["Measure", "Review the result against the agreed baseline."]],
  },
};

function Platform({ x, y, width = 176, id }: { x: number; y: number; width?: number; id: string }) {
  const half = width / 2;
  return <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0 ${half} -35 ${width} 0 ${half} 35Z`} fill={`url(#${id}-plate)`} stroke="#95a8b5" strokeOpacity=".46" />
    <path d={`M0 0v11l${half} 35 ${half} -35V0l-${half} 35Z`} fill="#0c1721" stroke="#8fa4b3" strokeOpacity=".28" />
    <path d={`M12 0 ${half} -29 ${width - 12} 0 ${half} 29Z`} stroke="#d7c79c" strokeOpacity=".2" />
    <path d={`M${half} 35v11`} stroke="#d8c596" strokeOpacity=".5" />
  </g>;
}
function Prism({ x, y, size = 64, id, gold = false }: { x: number; y: number; size?: number; id: string; gold?: boolean }) {
  return <g transform={`translate(${x} ${y})`} stroke={gold ? `url(#${id}-gold)` : "#a0b6c2"} strokeWidth="1.15">
    <path d={`M0 ${-size} ${size * .88} ${-size * .5}v${size}L0 ${size} ${-size * .88} ${size * .5}v-${size}Z`} fill={`url(#${id}-glass)`} />
    <path d={`M${-size * .88} ${-size * .5} 0 0l${size * .88} ${-size * .5}M0 0v${size}`} />
    <path d={`M0 ${-size * .77} ${size * .66} ${-size * .39}v${size * .77}L0 ${size * .77} ${-size * .66} ${size * .38}v-${size * .77}Z`} strokeOpacity=".25" strokeWidth=".7" />
  </g>;
}
function Page({ x, y, id, sealed = false, scale = 1 }: { x: number; y: number; id: string; sealed?: boolean; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="m0 0 100-17 22 19v122L20 143 0 125Z" fill={`url(#${id}-glass)`} stroke={`url(#${id}-gold)`} strokeWidth="1.2" />
    <path d="m0 0 20 19 102-17M20 19v124" stroke="#a4b8c2" strokeOpacity=".6" />
    <path d="m35 41 66-10m-66 23 49-7m-49 65 66-10" stroke="#b5c7cc" strokeOpacity=".5" strokeWidth="1.3" />
    {sealed ? <><circle cx="70" cy="78" r="22" fill="#152a32" stroke="#d7c293" /><circle cx="70" cy="78" r="17" stroke="#d7c293" strokeOpacity=".33" /><path d="m61 78 6 6 13-14" stroke="#ead8b2" strokeWidth="2" /></> : <><path d="m35 69 66-10m-66 23 56-8m-56 23 35-5" stroke="#b5c7cc" strokeOpacity=".35" strokeWidth="1.3" /><path d="m86 103 6 5 11-14" stroke="#dec99a" strokeWidth="1.6" /></>}
  </g>;
}
function Book({ x, y, id, scale = 1 }: { x: number; y: number; id: string; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={`url(#${id}-gold)`} strokeLinejoin="round">
    <path d="M0 2q46-20 91 0 45-20 91 0v61q-46-17-91 1Q45 46 0 64Z" fill={`url(#${id}-glass)`} strokeWidth="1.2" />
    <path d="M91 2v62M0 64v9q45-18 91-1 45-17 91 0v-9" strokeWidth="1.1" />
    <path d="M14 16q31-10 61 0M14 28q31-10 61 0M14 40q31-10 61 0M107 16q31-10 61 0M107 28q31-10 61 0M107 40q31-10 61 0" stroke="#abbfc8" strokeOpacity=".4" />
  </g>;
}
function Rack({ x, y, id, active = false, scale = 1 }: { x: number; y: number; id: string; active?: boolean; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 6 29-8 89 4 59 20Z" fill={`url(#${id}-metal)`} stroke="#b6c4ca" strokeOpacity=".6" />
    <path d="m59 20 30-16v120l-30 16Z" fill="#101e2a" stroke="#91a9b9" strokeOpacity=".42" />
    <path d="m0 6 59 14v120L0 125Z" fill={`url(#${id}-plate)`} stroke="#b7c4ca" strokeOpacity=".65" />
    {[0, 1, 2, 3, 4].map(row => <g key={row} transform={`translate(6 ${20 + row * 21})`}>
      <path d="m0 0 46 10v13L0 12Z" fill={active ? "#243635" : "#12212d"} stroke={active ? "#c6b481" : "#6c8190"} strokeOpacity=".55" strokeWidth=".7" />
      <path d="m6 6 23 5" stroke="#9db3bd" strokeOpacity=".45" />
      <circle cx="38" cy="13" r="1.8" fill={active ? "#e8cf94" : "#5c7383"} />
    </g>)}
    <path d="m67 27 14-7v96l-14 7Z" fill="#70919d0d" stroke="#9db3bd" strokeOpacity=".2" />
  </g>;
}
function Node({ x, y, gold = true }: { x: number; y: number; gold?: boolean }) {
  return <g><circle cx={x} cy={y} r="7" fill="#10202b" stroke={gold ? "#bda976" : "#7c95a5"} strokeOpacity=".8" /><circle cx={x} cy={y} r="2" fill={gold ? "#e2cc99" : "#a6bbc6"} /></g>;
}
function Lock({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke="#e1cfa5" strokeWidth="1.3"><path d="M-10-1v-8a10 10 0 0 1 20 0v8" /><rect x="-15" y="-1" width="30" height="26" rx="3" fill="#142732" /><circle cy="10" r="2" /><path d="M0 12v5" /></g>;
}
function Check({ x, y, radius = 24 }: { x: number; y: number; radius?: number }) {
  return <g transform={`translate(${x} ${y})`}><circle r={radius} fill="#162b33" stroke="#d3bd8a" /><circle r={radius - 5} stroke="#d3bd8a" strokeOpacity=".25" /><path d="m-9 0 6 6 13-14" stroke="#ecd8ac" strokeWidth="1.8" /></g>;
}
function EcosystemScene({ id }: { id: string }) {
  return <>
    <g stroke={`url(#${id}-gold)`} strokeWidth="1.1" strokeOpacity=".55">
      <path d="M255 130h85l95 70m-182 115h88l91-72m136-43 92-70h86m-178 112 92 71h89" />
      <path d="M500 107V61m0 263v51M277 131l83-38 141-25 142 25 81 38M277 315l83 37 141 22 142-22 81-37" strokeOpacity=".2" />
      <ellipse cx="500" cy="225" rx="327" ry="124" strokeDasharray="2 9" strokeOpacity=".25" />
    </g>
    <Platform x={90} y={158} id={id} /><Book x={103} y={86} id={id} scale={.85} />
    <Platform x={105} y={351} id={id} /><Page x={147} y={228} id={id} scale={.78} />
    <Platform x={736} y={156} id={id} /><Prism x={825} y={95} size={48} id={id} gold /><Lock x={825} y={92} />
    <Platform x={727} y={350} id={id} /><Page x={763} y={229} id={id} scale={.8} sealed />
    <Platform x={397} y={278} width={206} id={id} />
    <Prism x={500} y={207} size={83} id={id} gold />
    <image href="/media/zen-brand-logo-white-192.webp" x="465" y="167" width="70" height="70" preserveAspectRatio="xMidYMid meet" style={{mixBlendMode:"screen"}} />
    <Node x={340} y={130} /><Node x={660} y={130} /><Node x={340} y={315} /><Node x={660} y={315} />
  </>;
}
function LearningScene({ id }: { id: string }) {
  return <>
    <g stroke={`url(#${id}-gold)`} fill="none"><path d="M128 332h153l96-66h164l91-66h190" strokeOpacity=".4" /><path d="m279 332 10-5m80-55 10-7m160 1 11-8m72-52 11-8" strokeWidth="3" strokeOpacity=".8" /><path d="M161 337V187m299 84V116m286 85V46" strokeOpacity=".2" strokeDasharray="3 7" /></g>
    <Platform x={91} y={329} width={205} id={id} /><Book x={106} y={235} id={id} />
    <Platform x={385} y={260} width={205} id={id} /><Prism x={488} y={180} size={65} id={id} gold />
    <Platform x={674} y={194} width={205} id={id} /><Page x={720} y={64} id={id} scale={.87} sealed />
    <path d="m403 153 25-13m119-16 23-13M404 206l24-13m120-16 25-13M467 103v-21m40 13V73" stroke="#9eb6c2" strokeOpacity=".45" />
    <Node x={292} y={328} /><Node x={590} y={260} /><Node x={881} y={194} />
  </>;
}
function EvidenceScene({ id }: { id: string }) {
  return <>
    <g stroke="#9db6c2" strokeOpacity=".3"><path d="M84 286h145l82-45h87m252-89h83l66 43h111M84 318h111l55 30h144m254-59h85l44-28h126" /><path d="M231 286v-88h84m419 0v-64h78" strokeDasharray="3 6" /></g>
    <Platform x={334} y={344} width={340} id={id} />
    <Page x={391} y={122} id={id} scale={1.13} />
    <Page x={426} y={104} id={id} scale={1.13} />
    <Page x={461} y={86} id={id} scale={1.13} sealed />
    <Node x={84} y={286} /><Node x={84} y={318} gold={false} /><Node x={910} y={195} /><Node x={903} y={261} gold={false} />
    <g transform="translate(185 197)" stroke="#c6b384"><path d="m0-28 25 14v28L0 28-25 14v-28Z" fill={`url(#${id}-glass)`} /><path d="m-9 0 6 6 13-14" strokeWidth="1.6" /></g>
    <g transform="translate(811 132)" stroke="#a9bec9"><circle r="28" /><circle r="20" strokeOpacity=".25" /><path d="M-12 0h24M0-12v24" strokeOpacity=".8" /></g>
    <path d="M315 380h369" stroke={`url(#${id}-gold)`} strokeOpacity=".4" /><path d="M357 376v8m284-8v8" stroke="#c8b588" />
  </>;
}
function RecoveryScene({ id }: { id: string }) {
  return <>
    <g stroke={`url(#${id}-gold)`} strokeWidth="1.1"><path d="M129 123h111l99 101h89m-299 2h299M129 329h111l99-101h89" strokeOpacity=".55" /><path d="M573 225h75l63-104h145m-208 104 64 1h144m-208-1 63 104h145" strokeOpacity=".55" /><path d="m333 218 9 6-9 6m369-115 10 6-10 6m1 193 9 6-9 6" /></g>
    {[111, 214, 317].map((y, index) => <g key={y} transform={`translate(90 ${y})`}><rect width="115" height="42" rx="3" fill={`url(#${id}-plate)`} stroke="#95adbd" strokeOpacity=".5" /><path d="M15 13h59m-59 10h78" stroke="#b1c3cb" strokeOpacity=".4" /><circle cx="97" cy="21" r="3" fill={index === 1 ? "#cfb782" : "#829aa8"} /></g>)}
    <Platform x={393} y={306} width={214} id={id} />
    <Prism x={500} y={225} size={73} id={id} gold />
    <ellipse cx="500" cy="225" rx="108" ry="41" transform="rotate(-31 500 225)" stroke="#cdb98a" strokeOpacity=".65" />
    <path d="M401 277 383 290m205-117 18-13" stroke="#e0cca1" strokeWidth="2" />
    {[121, 226, 329].map((y, index) => <g key={y} transform={`translate(783 ${y - 26})`}><path d="m0 8 48-18 48 18v41L48 68 0 49Z" fill={`url(#${id}-glass)`} stroke={index === 1 ? "#dec797" : "#8ca6b5"} /><path d="m0 8 48 19L96 8M48 27v41" stroke="#b2c2ca" strokeOpacity=".4" /><path d="m35 30 10 10 16-19" stroke="#dac397" strokeWidth="1.5" /></g>)}
    <Node x={339} y={225} /><Node x={648} y={225} />
  </>;
}
function InfrastructureScene({ id }: { id: string }) {
  return <>
    <Platform x={92} y={326} width={252} id={id} /><Rack x={127} y={156} id={id} /><Rack x={223} y={172} id={id} />
    <Platform x={655} y={326} width={252} id={id} /><Rack x={692} y={156} id={id} active /><Rack x={787} y={172} id={id} active />
    <g stroke="#8ba3b2" strokeWidth="1.1"><path d="M93 356h146l54-29h44m326 0h41l52 29h151" strokeOpacity=".45" /><path d="M342 224h57m201 0h56" strokeDasharray="4 6" strokeOpacity=".7" /><path d="M308 143V94h62m260 0h63v49" strokeOpacity=".35" /></g>
    <Prism x={500} y={219} size={68} id={id} gold />
    <g transform="translate(500 215)" stroke="#dfc99c" strokeWidth="1.6" strokeLinejoin="round"><path d="m-1-29-20 33h22l-5 28 27-39H1l7-22" /><path d="M-36 32h15m44-62h15" strokeOpacity=".4" /></g>
    <path d="M460 106V73h80v33m-55-33V55h30v18M470 106h60" stroke="#9db5bf" strokeOpacity=".55" />
    <Node x={370} y={94} gold={false} /><Node x={630} y={94} /><path d="M359 88l22 12m-22 0 22-12" stroke="#b5a384" strokeWidth="1.2" /><Check x={630} y={94} radius={17} />
    <path d="M361 367h277" stroke="#c9b78b" strokeOpacity=".25" /><path d="M365 362v10m269-10v10" stroke="#c9b78b" strokeOpacity=".6" />
  </>;
}
function MethodScene({ id }: { id: string }) {
  return <>
    <g stroke={`url(#${id}-gold)`} strokeWidth="1.1" strokeOpacity=".55"><path d="M209 289h73l52-1h92m113 0h61l54-1h93" /><path d="m271 284 9 5-9 5m320-11 9 5-9 5" /></g>
    {[83, 298, 513, 728].map(x => <Platform key={x} x={x} y={298} width={188} id={id} />)}
    <g transform="translate(173 200)" stroke="#a7bbc6"><path d="m-51-16 51-29 51 29v58L0 71l-51-29Z" fill={`url(#${id}-glass)`} /><path d="M-51-16 0 13l51-29M0 13v58" strokeOpacity=".5" /><circle cy="-20" r="36" stroke="#d5bf8e" strokeWidth="1.4" /><path d="m26 5 18 20" stroke="#ddc89c" strokeWidth="3" /><path d="M-16-20h32m-16-16v32" strokeOpacity=".4" /></g>
    <Prism x={392} y={203} size={63} id={id} gold />
    <path d="M329 140h126m-126 125h126M323 145v115m138-115v115" stroke="#9db4c0" strokeOpacity=".25" /><path d="M343 135v10m99-10v10m-99 115v10m99-10v10" stroke="#c8b585" strokeOpacity=".6" />
    <Page x={560} y={131} id={id} scale={.8} sealed />
    <g transform="translate(822 204)"><circle r="61" fill={`url(#${id}-glass)`} stroke="#a2b8c5" strokeOpacity=".65" /><circle r="49" stroke="#d5bd88" strokeOpacity=".65" /><path d="M-75 0h25m100 0h25M0-75v25m0 100v25" stroke="#c8b98e" /><Check x={0} y={0} radius={29} /><path d="M-42-42l9 9m66 66 9 9m0-84-9 9m-66 66-9 9" stroke="#9bb1be" strokeOpacity=".5" /></g>
  </>;
}

/** Server-rendered conceptual plates. All explanatory labels remain readable HTML. */
export default function EcosystemIllustration({ variant = "ecosystem", compact = false }: { variant?: EcosystemIllustrationVariant; compact?: boolean }) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = `zen-plate-${variant}-${reactId}`;
  const content = CONTENT[variant];
  const Scene = { ecosystem: EcosystemScene, learning: LearningScene, evidence: EvidenceScene, recovery: RecoveryScene, infrastructure: InfrastructureScene, method: MethodScene }[variant];
  return <figure className={`${styles.plate} ${compact ? styles.compact : ""}`} aria-labelledby={`${id}-title`}>
    <style href="zen-editorial-plates" precedence="zen-editorial-plates">{chapterCss}</style>
    <header className={styles.header}><span>{content.serial}</span><span>CONCEPTUAL PLATE</span></header>
    <div className={styles.drawing}>
      <svg viewBox="0 0 1000 440" fill="none" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`${id}-gold`} x1="60" y1="20" x2="950" y2="400" gradientUnits="userSpaceOnUse"><stop stopColor="#756446" /><stop offset=".27" stopColor="#d6c293" /><stop offset=".48" stopColor="#f1dfb8" /><stop offset=".67" stopColor="#aa9463" /><stop offset="1" stopColor="#e1d2ac" /></linearGradient>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="130" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="#c5cfd2" /><stop offset=".25" stopColor="#718895" /><stop offset=".52" stopColor="#263c4b" /><stop offset=".73" stopColor="#a0b3bc" /><stop offset="1" stopColor="#374e5d" /></linearGradient>
          <linearGradient id={`${id}-plate`} x1="30" y1="0" x2="220" y2="130" gradientUnits="userSpaceOnUse"><stop stopColor="#314654" /><stop offset=".48" stopColor="#172a37" /><stop offset="1" stopColor="#0a151f" /></linearGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="250" y2="220" gradientUnits="userSpaceOnUse"><stop stopColor="#adc4cd" stopOpacity=".15" /><stop offset=".6" stopColor="#7096a8" stopOpacity=".035" /><stop offset="1" stopColor="#dfcda7" stopOpacity=".14" /></linearGradient>
          <radialGradient id={`${id}-ground`}><stop stopColor="#91b0bd" stopOpacity=".15" /><stop offset="1" stopColor="#91b0bd" stopOpacity="0" /></radialGradient>
          <pattern id={`${id}-grid`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" stroke="#9eb7c4" strokeOpacity=".055" strokeWidth=".7" /><circle r="1" fill="#b4c8d1" fillOpacity=".12" /></pattern>
        </defs>
        <rect width="1000" height="440" fill={`url(#${id}-grid)`} />
        <ellipse cx="500" cy="330" rx="440" ry="90" fill={`url(#${id}-ground)`} />
        <path d="M33 47V31h17m900 0h17v16M33 393v16h17m900 0h17v-16" stroke="#acbdc7" strokeOpacity=".35" />
        <Scene id={id} />
      </svg>
    </div>
    <figcaption className={styles.caption}>
      <div className={styles.intro}><strong id={`${id}-title`}>{content.title}</strong><p>{content.description}</p></div>
      <ol className={styles.stages} style={{ "--plate-stages": content.stages.length } as React.CSSProperties}>
        {content.stages.map(([title, detail], index) => <li key={title}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{title}</strong><p>{detail}</p></div></li>)}
      </ol>
    </figcaption>
  </figure>;
}
