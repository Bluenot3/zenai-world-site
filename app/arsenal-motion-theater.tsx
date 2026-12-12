"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./arsenal-motion-theater.module.css";
import { observeVisibility, subscribeMediaChange } from "../lib/browser-lifecycle";
import { createBrowserModuleLoader } from "../lib/browser-module-loader";
import ArsenalCredentialEdition from "./arsenal-vector-scenes";

const SCENES = [
  { id: "globe", name: "Engraved world", label: "World", detail: "Connected intelligence. A world in motion.", aspect: "1.6" },
  { id: "vault", name: "Crystal knowledge vault", label: "Vault", detail: "Your knowledge, suspended in light and glass.", aspect: "1" },
  { id: "certificate", name: "The official credential", label: "Certificate", detail: "The ZEN AI Literacy Program certificate every graduate receives — animated.", aspect: "1.5" },
  { id: "network", name: "Agent constellation", label: "Fleet", detail: "A single direction. A coordinated fleet.", aspect: "1.6" },
  { id: "usmap", name: "Intelligence in motion", label: "Reach", detail: "Engraved cartography and coherent waves of connection.", aspect: "1.6" },
  { id: "seal", name: "Sovereign seal", label: "Seal", detail: "Intricate engraving. Holographic light. The ZEN signature.", aspect: "1.6" },
] as const;
type Scene = typeof SCENES[number];
type Controller = { setActive: (active: boolean) => void; destroy: () => void };
type MotionModule = { mountScene: (host: HTMLElement, surface: HTMLElement, options: { scene: string; onLive: () => void; onFail: () => void }) => Controller };
// The original ZEN Foil editions (WebGPU, falling back to WebGL2) render these
// scenes on every device that offers a GPU context, phones and tablets included.
const FOIL_SCENES: ReadonlySet<string> = new Set(["globe", "vault", "usmap", "seal"]);
const loadFoil = createBrowserModuleLoader<MotionModule>("/foil/arsenal-motion-v4.js",
  () => (window as Window & { ZenArsenalMotion?: MotionModule }).ZenArsenalMotion);
// Canvas 2D engine: draws Fleet everywhere, and stands in for the foil editions
// only where no GPU context can be created, so no visitor sees a frozen card.
const loadLiving = createBrowserModuleLoader<MotionModule>("/foil/arsenal-living-v5.js",
  () => (window as Window & { ZenArsenalLiving?: MotionModule }).ZenArsenalLiving);
// A browser that cannot run the foil renderer once will not run it for the next scene.
let foilUnavailable = false;

function ControlIcon({ name }: { name: "expand" | "close" | "pause" | "play" | "previous" | "next" }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={name === "expand" ? "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" : name === "close" ? "m5 5 14 14M5 19 19 5" : name === "pause" ? "M9 5v14M15 5v14" : name === "play" ? "m8 5 11 7-11 7V5Z" : name === "previous" ? "m14 5-7 7 7 7" : "m10 5 7 7-7 7"} /></svg>;
}

function SceneIcon({ scene }: { scene: Scene["id"] }) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
    {scene === "globe" ? <><circle cx="16" cy="16" r="12" /><ellipse cx="16" cy="16" rx="6" ry="12" /><path d="M4 16h24M6 10h20M6 22h20" /></> :
      scene === "vault" ? <><path d="m16 3 12 7v13l-12 7-12-7V10L16 3Z" /><path d="m4 10 12 7 12-7M16 17v13" /><path d="m10 7 12 7v12" opacity=".5" /></> :
      scene === "certificate" ? <><rect x="4" y="6" width="24" height="19" rx="2" /><path d="M8 10h16M8 14h11M8 18h7" /><circle cx="23" cy="23" r="4" /><path d="m20 26-1 5 4-2 4 2-1-5" /></> :
      scene === "network" ? <><circle cx="16" cy="16" r="5" /><path d="M12 12 6 6m14 6 6-6m-14 14-6 6m14-6 6 6" />{[[5, 5], [27, 5], [5, 27], [27, 27]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />)}</> :
      scene === "usmap" ? <><path d="m3 10 7-5 12 4 7-3v17l-7 3-12-4-7 5V10Z" /><path d="M10 5v17M22 9v17M7 16q9-9 18 2" /><circle cx="7" cy="16" r="2" /><circle cx="25" cy="18" r="2" /></> :
      <><circle cx="16" cy="16" r="11" /><circle cx="16" cy="16" r="8" /><path d="m11 11 10 10m0-10L11 21M8 25l-2 5 6-2m12-3 2 5-6-2" /></>}
  </svg>;
}

function useMotionPreference() {
  const [pageVisible, setPageVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReduced(preference.matches);
    const syncPage = () => setPageVisible(!document.hidden);
    syncPreference(); syncPage();
    const unsubscribe = subscribeMediaChange(preference, syncPreference);
    document.addEventListener("visibilitychange", syncPage);
    return () => { unsubscribe(); document.removeEventListener("visibilitychange", syncPage); };
  }, []);
  return { pageVisible, reduced };
}

function MotionSurface({ scene, running, reduced, suspended = false, enabled = true }: { scene: Scene; running: boolean; reduced: boolean; suspended?: boolean; enabled?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const active = useRef(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [foilFailed, setFoilFailed] = useState(foilUnavailable);
  // The official credential is layered HTML over the certificate artwork.
  const vector = scene.id === "certificate";
  const engine = vector ? "credential" : FOIL_SCENES.has(scene.id) && !foilFailed ? "foil" : "living";
  active.current = visible && enabled && !suspended && (running || reduced);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    // Leaving the nearby viewport releases the view and its backing store.
    const proximity = observeVisibility(node, setNear, { rootMargin: "120px" });
    const viewport = observeVisibility(node, setVisible, { threshold: .05 });
    return () => { proximity(); viewport(); };
  }, []);

  useEffect(() => {
    setLive(false); setFailed(false);
    // Reduced motion still mounts: both engines paint one composed still frame.
    if (!near || engine === "credential" || suspended || !enabled) return;
    let disposed = false;
    const fail = () => {
      if (disposed) return;
      setLive(false);
      if (engine === "foil") { foilUnavailable = true; setFoilFailed(true); } else setFailed(true);
    };
    (engine === "foil" ? loadFoil() : loadLiving()).then(module => {
      if (disposed || !host.current || !surface.current) return;
      controller.current = module.mountScene(host.current, surface.current, {
        scene: scene.id,
        onLive: () => { if (!disposed) setLive(true); },
        onFail: fail,
      });
      controller.current.setActive(active.current);
    }).catch(fail);
    return () => { disposed = true; controller.current?.destroy(); controller.current = null; };
  }, [near, scene.id, reduced, engine, suspended, enabled]);

  useEffect(() => { controller.current?.setActive(active.current); }, [running, reduced, visible, live, suspended, enabled]);

  return <div ref={host} className={styles.surface} data-motion-stage data-scene={scene.id} data-engine={engine} data-live={vector || live} data-running={running && visible && enabled && !suspended} role="img" aria-label={`${scene.name}. ${scene.detail}`}>
    <div className={styles.sceneFrame} style={{ "--scene-aspect": scene.aspect } as CSSProperties}>
      {vector ? <ArsenalCredentialEdition running={running && visible && enabled && !suspended && !reduced} /> : <>
      <div className={styles.fallback}>
        {/* Approved brand artwork holds the frame until the first painted frame. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand-artwork/zen-treasury-seal-v2-480.webp" width={480} height={480} alt="" loading="lazy" decoding="async" />
        <span>{scene.name}</span>{failed ? <small>Still artwork · animation unavailable</small> : <small className={styles.loading}>Rendering</small>}
      </div>
      <div ref={surface} className={styles.gpu} aria-hidden="true" />
      </>}
    </div>
  </div>;
}

export function ArsenalCrystalVault() {
  const { pageVisible, reduced } = useMotionPreference();
  const [paused, setPaused] = useState(false);
  return <div className={styles.standalone} aria-label="Arsenal crystal vault sculpture">
    <MotionSurface scene={SCENES[1]} running={pageVisible && !paused && !reduced} reduced={reduced} enabled={pageVisible} />
    <button type="button" className={styles.sculpturePause} disabled={reduced} onClick={() => setPaused(value => !value)} aria-label={paused ? "Resume crystal vault animation" : "Pause crystal vault animation"}><ControlIcon name={paused || reduced ? "play" : "pause"} /></button>
  </div>;
}

export default function ArsenalMotionTheater() {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const elapsed = useRef(0);
  const { pageVisible, reduced } = useMotionPreference();
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);
  const scene = SCENES[selected];
  const motion = pageVisible && !paused && !reduced;
  const cycling = (visible || expanded) && motion && !focused;

  useEffect(() => {
    const stage = root.current?.querySelector("[data-motion-stage]");
    if (stage) return observeVisibility(stage, setVisible, { threshold: .1 });
  }, []);

  useEffect(() => {
    if (!cycling) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      elapsed.current += now - previous; previous = now;
      if (elapsed.current >= 10_000) {
        const steps = Math.floor(elapsed.current / 10_000);
        elapsed.current %= 10_000;
        setSelected(value => (value + steps) % SCENES.length);
      }
      root.current?.style.setProperty("--motion-progress", String(elapsed.current / 10_000));
    }, 100);
    return () => clearInterval(timer);
  }, [cycling]);

  useEffect(() => {
    const element = dialog.current;
    if (!expanded || !element) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => { if (element.open) element.close(); document.body.style.overflow = previousOverflow; previousFocus?.focus({ preventScroll: true }); };
  }, [expanded]);

  function select(index: number) {
    setSelected((index + SCENES.length) % SCENES.length); elapsed.current = 0;
    root.current?.style.setProperty("--motion-progress", "0");
  }

  const selector = <div className={styles.scenes} aria-label="Choose an Arsenal animation">{SCENES.map((item, index) => <button type="button" key={item.id} onClick={() => select(index)} aria-pressed={selected === index} aria-label={item.name}><SceneIcon scene={item.id} /><span>{item.label}</span></button>)}</div>;
  return <section ref={root} className={styles.theater} aria-label="Arsenal live animation collection" data-first-scene="globe" data-second-scene="vault"
    onFocusCapture={event => setFocused((event.target as HTMLElement).matches(":focus-visible"))}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <header className={styles.header}><span><i aria-hidden="true" /> THE LIVING COLLECTION</span><button type="button" onClick={() => setExpanded(true)} aria-label="Expand Arsenal animation"><ControlIcon name="expand" /></button></header>
    <MotionSurface scene={scene} running={motion && visible && !expanded} reduced={reduced} suspended={expanded} enabled={pageVisible} />
    <div className={styles.caption}><div><small>0{selected + 1} / 06</small><h4>{scene.name}</h4></div><span>{scene.id === "certificate" ? "Official credential · animated edition" : "Conceptual visualization"}</span></div>
    {selector}
    <footer className={styles.footer}>
      <button type="button" onClick={() => select(selected - 1)} aria-label="Previous Arsenal animation"><ControlIcon name="previous" /></button>
      <button type="button" className={styles.pause} disabled={reduced} onClick={() => { setPaused(value => !value); setFocused(false); }} aria-label={paused ? "Resume Arsenal animations" : "Pause Arsenal animations"}><ControlIcon name={paused || reduced ? "play" : "pause"} /><span>{reduced ? "Still view" : paused ? "Play" : "Pause"}</span></button>
      <button type="button" onClick={() => select(selected + 1)} aria-label="Next Arsenal animation"><ControlIcon name="next" /></button>
      <div className={styles.progress} aria-hidden="true"><i /></div><span className={styles.loop}>10 SECOND LOOP</span>
    </footer>
    <dialog ref={dialog} className={styles.viewer} aria-labelledby="arsenal-motion-title" onCancel={event => { event.preventDefault(); setExpanded(false); }} onClose={() => setExpanded(false)} onClick={event => { if (event.target === event.currentTarget) setExpanded(false); }}>
      <header className={styles.viewerHeader}><div><small>THE ARSENAL COLLECTION</small><h4 id="arsenal-motion-title">{scene.name}</h4></div><button type="button" onClick={() => setExpanded(false)} aria-label="Close Arsenal animation"><ControlIcon name="close" /></button></header>
      {expanded && <MotionSurface scene={scene} running={motion} reduced={reduced} enabled={pageVisible} />}
      <p className={styles.detail}>{scene.detail}<span>{scene.id === "certificate" ? "Official credential · animated edition" : "Conceptual visualization"}</span></p>
      {selector}
      <footer className={styles.viewerFooter}><button type="button" onClick={() => select(selected - 1)}><ControlIcon name="previous" /> Previous</button><button type="button" disabled={reduced} onClick={() => setPaused(value => !value)}><ControlIcon name={paused || reduced ? "play" : "pause"} />{reduced ? "Still view" : paused ? "Play" : "Pause"}</button><button type="button" onClick={() => select(selected + 1)}>Next <ControlIcon name="next" /></button></footer>
    </dialog>
  </section>;
}
