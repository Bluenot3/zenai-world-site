"use client";

import { useId } from "react";
import styles from "./arsenal-vector-scenes.module.css";

const NODES = [
  ["Research", "Discover", "M7 3h9l5 5v17H7zM16 3v6h5M11 13h6m-6 5h6"],
  ["Content", "Create", "m6 23 3-9L21 2l5 5-12 12-8 4ZM9 14l5 5"],
  ["Knowledge", "Ground", "M3 5q7-3 12 1 5-4 12-1v19q-7-3-12 0-5-3-12 0V5Zm12 1v18"],
  ["Operations", "Coordinate", "M5 6h20M5 15h20M5 24h20M10 3v6m10 3v6M11 21v6"],
  ["Code", "Build", "m10 6-7 9 7 9m10-18 7 9-7 9M17 3l-4 24"],
  ["Delivery", "Carry forward", "M3 14 27 3l-9 24-5-9-10-4Zm10 4L27 3"],
] as const;

export default function ArsenalVectorScene({ scene, running }: { scene: "network" | "certificate"; running: boolean }) {
  const id = `edition-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (scene === "certificate") return <div className={styles.certificateScene} data-running={running}>
    <div className={styles.paper}>
      <div className={styles.documentRegister}><span>THE ZEN COLLECTION</span><span>DESIGN STUDY · UNISSUED</span></div>
      <div className={styles.certificateBrand}><img src="/media/zen-brand-logo-white-96.webp" width={44} height={44} alt="" loading="lazy" decoding="async" /><span>ZEN AI Co.</span></div>
      <span className={styles.pioneer}>AI PIONEER / HUMAN CAPABILITY</span>
      <h5>Intelligence<br /><em>made tangible.</em></h5>
      <div className={styles.rule}><span /><i>✦</i><span /></div>
      <p>A certificate design inspired by the founding mission:<br />learn, build, deploy, and carry the evidence forward.</p>
      <div className={styles.certificateFoot}>
        <span>LEARN · BUILD<br /><b>Knowledge into agency</b></span>
        <div className={styles.medallion}><Rosette id={`${id}-seal`} /><img src="/media/zen-brand-logo-white-96.webp" width={40} height={40} alt="" loading="lazy" decoding="async" /></div>
        <span>DEPLOY · PROVE<br /><b>Work made visible</b></span>
      </div>
      <div className={styles.documentSerial}><span>THE PIONEER EDITION</span><span>DECORATIVE ARTWORK / NO CREDENTIAL ISSUED</span></div>
      <span className={styles.paperLight} aria-hidden="true" />
    </div>
  </div>;
  return <div className={styles.networkScene} data-running={running}>
    <div className={styles.networkRegister}><span>ARSENAL</span><span>INTELLIGENCE, COORDINATED.</span></div>
    <div className={styles.constellation}>
      <svg className={styles.traces} viewBox="0 0 1000 640" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id={`${id}-trace`}><stop stopColor="#72bfba" /><stop offset=".5" stopColor="#e5cf98" /><stop offset="1" stopColor="#a79bc7" /></linearGradient></defs>
        <ellipse cx="500" cy="320" rx="350" ry="232" stroke={`url(#${id}-trace)`} strokeOpacity=".2" strokeWidth=".8" />
        {["M160 100C305 100 320 280 500 320","M840 100C695 100 680 280 500 320","M160 320H500","M840 320H500","M160 540C305 540 320 360 500 320","M840 540C695 540 680 360 500 320"].map((path,i)=><g key={path}><path d={path} stroke={`url(#${id}-trace)`} strokeOpacity=".5" strokeWidth="1" vectorEffect="non-scaling-stroke" /><path className={styles.traceSignal} d={path} stroke={`url(#${id}-trace)`} strokeWidth="2" strokeDasharray="10 850" style={{animationDelay:`${i*-1.4}s`}} vectorEffect="non-scaling-stroke" /></g>)}
      </svg>
      <div className={styles.networkCore}><Rosette id={`${id}-core`} /><div><img src="/media/zen-brand-logo-white-192.webp" alt="" width={80} height={80} loading="lazy" decoding="async" /></div><span>ONE DIRECTION</span></div>
      {NODES.map(([title,detail,glyph],i)=><div className={styles.node} data-position={i} key={title}><span className={styles.nodeIcon}><svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden="true"><path d={glyph} /></svg></span><strong>{title}</strong><small>{detail}</small></div>)}
    </div>
    <div className={styles.networkFoot}><span><i /> ONE CONNECTED ENVIRONMENT</span><span>THE ARSENAL COLLECTION / 04</span></div>
  </div>;
}

function Rosette({ id }: { id: string }) {
  return <svg className={styles.rosette} viewBox="0 0 240 240" fill="none" aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="#87d6c6" /><stop offset=".45" stopColor="#e5d5a0" /><stop offset="1" stopColor="#a9a3d1" /></linearGradient></defs><g stroke={`url(#${id})`} strokeWidth=".55">{Array.from({length:24},(_,i)=><ellipse key={i} cx="120" cy="120" rx="107" ry="67" transform={`rotate(${i*7.5} 120 120)`} opacity=".6" />)}<circle cx="120" cy="120" r="113" strokeOpacity=".45" /><circle cx="120" cy="120" r="58" strokeOpacity=".6" /></g></svg>;
}
