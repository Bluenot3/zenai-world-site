"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "./site-image";
import ArsenalMotionTheater from "./arsenal-motion-theater";
import styles from "./arsenal-showcase.module.css";
import { observeVisibility, subscribeMediaChange } from "../lib/browser-lifecycle";

const EDITIONS = [
  {
    src: "/media/arsenal/meet-your-fleet-original.jpg",
    original: "/media/arsenal/meet-your-fleet-original.jpg",
    title: "Meet your fleet.",
    eyebrow: "Your agents. Coordinated.",
    description: "Bring your agents, knowledge, and tools together. Give the work a direction and a place to happen.",
    short: "Meet your fleet",
    alt: "Meet Your Fleet — the ZEN Arsenal poster with a crowned holographic Z crest, gold laurel and jeweled border, and an Arsenal agents interface.",
  },
  {
    src: "/media/arsenal/while-you-sleep-original.jpg",
    original: "/media/arsenal/while-you-sleep-original.jpg",
    title: "While you sleep, it executes.",
    eyebrow: "Execution, by design.",
    description: "Set the intention. Shape the workflow. Keep your knowledge, actions, and results in one connected environment.",
    short: "While you sleep",
    alt: "While You Sleep, It Executes — the ZEN Arsenal poster with a crowned holographic Z crest, jeweled gold border, command chronometer, and a luminous blue city on Earth.",
  },
] as const;

const INTERVAL = 10_000;

function Icon({ name }: { name: "left" | "right" | "pause" | "play" | "expand" | "close" }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    {name === "left" ? <path d="m14 5-7 7 7 7" /> : name === "right" ? <path d="m10 5 7 7-7 7" /> : name === "pause" ? <path d="M9 5v14M15 5v14" /> : name === "play" ? <path d="m8 5 11 7-11 7V5Z" /> : name === "expand" ? <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6" /> : <path d="m5 5 14 14M5 19 19 5" />}
  </svg>;
}

export default function ArsenalShowcase({ buildHref, campaign }: { buildHref: string; campaign?: string | null }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [viewer, setViewer] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const elapsed = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const running = visible && pageVisible && !paused && !reduced && !hovered && !focused && !viewer;
  const motion = visible && pageVisible && !paused && !reduced && !viewer;
  const record = EDITIONS[active];

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReduced(preference.matches);
    const syncPage = () => setPageVisible(!document.hidden);
    syncPreference(); syncPage();
    const unsubscribe = subscribeMediaChange(preference, syncPreference);
    document.addEventListener("visibilitychange", syncPage);
    const poster = root.current?.querySelector("[data-poster-stage]");
    const disconnect = poster ? observeVisibility(poster, setVisible, { threshold: .15 }) : () => {};
    return () => { disconnect(); unsubscribe(); document.removeEventListener("visibilitychange", syncPage); };
  }, []);

  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - previous;
      previous = now;
      if (document.hidden) return;
      elapsed.current += delta;
      if (elapsed.current >= INTERVAL) {
        const steps = Math.floor(elapsed.current / INTERVAL);
        elapsed.current %= INTERVAL;
        setActive(value => (value + steps) % EDITIONS.length);
      }
      root.current?.style.setProperty("--edition-progress", String(elapsed.current / INTERVAL));
    }, 80);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const element = dialog.current;
    if (!viewer || !element) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [viewer]);

  function select(index: number) {
    const next = (index + EDITIONS.length) % EDITIONS.length;
    setActive(next); elapsed.current = 0;
    root.current?.style.setProperty("--edition-progress", "0");
  }

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (reduced || paused || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    event.currentTarget.style.setProperty("--edition-light-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--edition-light-y", `${y * 100}%`);
  }

  return <section ref={root} className={styles.collection} data-running={running} data-motion={motion} aria-roledescription="carousel" aria-label="Arsenal gold and holographic poster collection"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={event => setFocused((event.target as HTMLElement).matches(":focus-visible"))} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <header className={styles.register}><span><i aria-hidden="true">✦</i> THE ARSENAL COLLECTION</span><span>ZEN AI CO. <i aria-hidden="true">/</i> 0{active + 1} — 02</span></header>
    <ArsenalMotionTheater />
    <details className={styles.posterDisclosure}><summary>Explore the Arsenal poster editions <span aria-hidden="true">+</span></summary>
    <div className={styles.layout}>
      <div className={styles.artwork}>
        <div className={styles.plate} data-poster-stage onPointerMove={tilt}
          onPointerLeave={event => { event.currentTarget.style.setProperty("--edition-light-x", "50%"); event.currentTarget.style.setProperty("--edition-light-y", "20%"); }}
          onPointerDown={event => { if (event.pointerType !== "mouse") swipe.current = { x: event.clientX, y: event.clientY }; }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={event => { const start = swipe.current; swipe.current = null; if (!start) return; const dx = event.clientX - start.x, dy = event.clientY - start.y; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) select(active + (dx < 0 ? 1 : -1)); }}>
          {EDITIONS.map((edition, index) => <div key={edition.original} className={styles.slide} data-active={active === index} aria-hidden={active !== index} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${EDITIONS.length}: ${edition.short}`}>
            {/* Native originals, with no upscaling, responsive recompression or GPU resampling. */}
            <Image src={edition.src} width={864} height={1536} alt={edition.alt} loading="lazy" fetchPriority="low" sizes="(max-width: 480px) calc(100vw - 4rem), (max-width: 820px) 460px, (max-width: 1280px) 42vw, 550px" />
          </div>)}
          <div className={styles.sheen} aria-hidden="true" />
          <div className={styles.keyline} aria-hidden="true" />
        </div>
        <button className={styles.detailButton} type="button" onClick={() => { setZoomed(false); setViewer(true); }}><Icon name="expand" /> View full detail <span aria-hidden="true">↗</span></button>
      </div>

      <div className={styles.story}>
        <div className={styles.editorial} key={record.original}>
          <p className={styles.eyebrow}>{record.eyebrow}</p>
          <h3>{record.title}</h3>
          <p className={styles.description}>{record.description}</p>
        </div>
        <div className={styles.editions} aria-label="Choose an Arsenal poster">
          {EDITIONS.map((edition, index) => <button key={edition.original} type="button" className={styles.edition} aria-pressed={active === index} onClick={() => select(index)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={index === 0 ? "/media/arsenal/meet-your-fleet-thumb.webp" : "/media/arsenal/while-you-sleep-thumb.webp"} width={45} height={80} alt="" loading="lazy" decoding="async" />
            <span><small>EDITION 0{index + 1}</small><strong>{edition.short}</strong></span><i aria-hidden="true">↗</i>
          </button>)}
        </div>
        <a className={styles.buildLink} href={buildHref} data-zen-destination-key="ARSENAL_BUILD" data-zen-cta="arsenal-collection-primary" data-zen-campaign={campaign ?? undefined}>Explore Arsenal <span aria-hidden="true">↗</span></a>
      </div>
    </div>

    <footer className={styles.transport}>
      <div className={styles.playback}>
        <button type="button" onClick={() => select(active - 1)} aria-label="Previous Arsenal poster"><Icon name="left" /></button>
        <button type="button" className={styles.pause} disabled={reduced} onClick={() => { if (paused) { setFocused(false); setHovered(false); } setPaused(!paused); }} aria-label={paused ? "Resume Arsenal poster rotation" : "Pause Arsenal poster rotation"}>{!reduced && <Icon name={paused ? "play" : "pause"} />}<span>{reduced ? "Manual viewing" : paused ? "Play" : "Pause"}</span></button>
        <button type="button" onClick={() => select(active + 1)} aria-label="Next Arsenal poster"><Icon name="right" /></button>
      </div>
      <div className={styles.progress} aria-hidden="true"><i /></div>
      <span className={styles.cadence}>{reduced ? "CHOOSE AN EDITION" : "10 SECOND LOOP"}</span>
    </footer>
    </details>
    <span className={styles.announcement} aria-live={running ? "off" : "polite"}>Poster {active + 1} of {EDITIONS.length}: {record.short}.</span>

    <dialog ref={dialog} className={styles.viewer} aria-labelledby="arsenal-viewer-title" onCancel={event => { event.preventDefault(); setViewer(false); }} onClose={() => setViewer(false)} onClick={event => { if (event.target === event.currentTarget) setViewer(false); }}>
      <header className={styles.viewerHead}><h4 id="arsenal-viewer-title">{record.short}</h4><button type="button" onClick={() => setZoomed(value => !value)} aria-pressed={zoomed}>{zoomed ? "Fit artwork" : "Zoom in"}</button><button type="button" onClick={() => setViewer(false)} aria-label="Close full-detail Arsenal poster"><Icon name="close" /></button></header>
      <div className={styles.viewerScroll} data-zoomed={zoomed}>
        <Image src={record.original} width={864} height={1536} alt={record.alt} loading="lazy" fetchPriority="low" sizes={zoomed ? "864px" : "(max-width: 760px) 94vw, 650px"} />
      </div>
      <footer className={styles.viewerFoot}><button type="button" onClick={() => select(active - 1)}><Icon name="left" /> Previous</button><a href={record.original} target="_blank" rel="noopener noreferrer">View original</a><button type="button" onClick={() => select(active + 1)}>Next <Icon name="right" /></button></footer>
    </dialog>
  </section>;
}
