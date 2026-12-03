"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import Image from "./site-image";
import styles from "./certificate-showcase.module.css";
import { observeVisibility, subscribeMediaChange } from "../lib/browser-lifecycle";

const RECORDS = [
  { src: "/national-first.png", width: 1672, height: 941, title: "The founding proclamation", label: "01 / National first", alt: "ZEN AI Co. — The first youth AI literacy program in United States history. Intelligence into capability." },
  { src: "/media/zen-ai-co-credential.webp", width: 2400, height: 1600, title: "The credential of capability", label: "02 / Certificate of achievement", alt: "ZEN AI Co. Certificate of Achievement, with signatures of Alexander Leschik and Ella Roxman. Certificate design with an unfilled recipient field." },
] as const;

export default function CertificateShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLElement>(null);
  const elapsed = useRef(0);
  const activeIndex = useRef(active);
  const bars = useRef<Array<HTMLElement | null>>([]);
  const tiltFrame = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  activeIndex.current = active;
  const running = visible && pageVisible && !paused && !reduced;

  function paintProgress() {
    bars.current.forEach((bar, index) => {
      if (bar) bar.style.transform = `scaleX(${index === activeIndex.current ? elapsed.current / 10000 : 0})`;
    });
  }
  useEffect(paintProgress, [active]);
  useEffect(() => () => cancelAnimationFrame(tiltFrame.current), []);
  useEffect(() => { if (paused || reduced) { cancelAnimationFrame(tiltFrame.current); tiltFrame.current = 0; } }, [paused, reduced]);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(preference.matches);
    const visibility = () => setPageVisible(!document.hidden);
    sync(); visibility();
    const unsubscribe = subscribeMediaChange(preference, sync);
    document.addEventListener("visibilitychange", visibility);
    const disconnect = root.current ? observeVisibility(root.current, setVisible, { threshold: 0.15 }) : () => {};
    return () => { disconnect(); unsubscribe(); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (document.hidden) { previous = now; return; }
      elapsed.current += now - previous;
      previous = now;
      if (elapsed.current >= 10000) {
        const steps = Math.floor(elapsed.current / 10000);
        elapsed.current %= 10000;
        activeIndex.current = (activeIndex.current + steps) % RECORDS.length;
        setActive(activeIndex.current);
      }
      paintProgress();
    }, 100);
    return () => clearInterval(timer);
  }, [running]);

  function select(index: number) { activeIndex.current = index; setActive(index); elapsed.current = 0; paintProgress(); }
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (reduced || paused || event.pointerType !== "mouse") return;
    const stage = event.currentTarget;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (tiltFrame.current) return;
    tiltFrame.current = requestAnimationFrame(() => {
      tiltFrame.current = 0;
      const box = stage.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = (pointer.current.x - box.left) / box.width;
      const y = (pointer.current.y - box.top) / box.height;
      stage.style.setProperty("--rx", `${(0.5 - y) * 3}deg`);
      stage.style.setProperty("--ry", `${(x - 0.5) * 3}deg`);
      stage.style.setProperty("--light-x", `${x * 100}%`);
      stage.style.setProperty("--light-y", `${y * 100}%`);
    });
  }

  return <figure ref={root} className={styles.showcase} data-running={running} aria-roledescription="carousel" aria-label="ZEN founding record and certificate of achievement">
    <div className={styles.register}><span>THE ZEN COLLECTION</span><span>EST. 2023 · WASHINGTON, D.C.</span></div>
    <div className={styles.stage} onPointerMove={tilt} onPointerLeave={event => { cancelAnimationFrame(tiltFrame.current); tiltFrame.current = 0; event.currentTarget.style.setProperty("--rx", "0deg"); event.currentTarget.style.setProperty("--ry", "0deg"); }}>
      <div className={styles.lightfield} aria-hidden="true" />
      {RECORDS.map((record, index) => <div key={record.src} className={styles.slide} data-active={active === index} aria-hidden={active !== index} role="group" aria-roledescription="slide" aria-label={`${index + 1} of 2: ${record.title}`}>
        <Image src={record.src} alt={record.alt} width={record.width} height={record.height} sizes="(max-width: 760px) 94vw, 1100px" loading="lazy" fetchPriority="low" unoptimized />
      </div>)}
      <div className={styles.foil} aria-hidden="true" />
      <div className={styles.edge} aria-hidden="true" />
    </div>
    <figcaption className={styles.caption}>
      <div className={styles.identity} aria-live={running ? "off" : "polite"}><span>{RECORDS[active].label}</span><strong>{RECORDS[active].title}</strong></div>
      <div className={styles.controls}>
        {RECORDS.map((record, index) => <button key={record.src} type="button" aria-label={`Show ${record.title.toLowerCase()}`} aria-pressed={active === index} onClick={() => select(index)} className={styles.recordButton}><span>0{index + 1}</span><i ref={node => { bars.current[index] = node; }} style={{ transform: "scaleX(0)" }} /></button>)}
        <button type="button" className={styles.pause} onClick={() => setPaused(value => !value)} disabled={reduced} aria-label={paused ? "Resume certificate rotation" : "Pause certificate rotation"}>{reduced ? "Manual" : paused ? "Play" : "Pause"}</button>
      </div>
    </figcaption>
    <div className={styles.foot}><span>INTELLIGENCE INTO CAPABILITY</span><Link href="/pioneer-outcomes">Explore the Pioneer story</Link><a href={active === 0 ? "/national-first.png" : "/media/zen-ai-co-credential.pdf"} target="_blank" rel="noopener noreferrer">View full record</a></div>
  </figure>;
}
