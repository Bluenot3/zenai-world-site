"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./arsenal-motion-theater.module.css";
import { observeVisibility, subscribeMediaChange } from "../lib/browser-lifecycle";
import { createBrowserModuleLoader } from "../lib/browser-module-loader";
import ArsenalCredentialEdition from "./arsenal-vector-scenes";

const SCENES = [
  { id: "globe", name: "Engraved world", label: "World", detail: "An engraved globe traces connections from Washington, D.C.", aspect: "1.6" },
  { id: "vault", name: "Crystal knowledge vault", label: "Vault", detail: "A crystal archive holds the documents and ideas behind a project.", aspect: "1" },
  { id: "certificate", name: "AI literacy certificate", label: "Certificate", detail: "A sample of the ZEN AI Literacy Program credential.", aspect: "1.5" },
  { id: "network", name: "Agent constellation", label: "Fleet", detail: "Six agents coordinate research, code, content and delivery.", aspect: "1.6" },
  { id: "usmap", name: "Intelligence in motion", label: "Reach", detail: "Waves radiate from Washington, D.C., where AI Pioneer began.", aspect: "1.6" },
  { id: "seal", name: "Sovereign seal", label: "Seal", detail: "The ZEN mark sits inside a ring of fine engraving and light.", aspect: "1.6" },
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
// Limit first paint per mount. One slow scene must not disable foil for other views.
const FIRST_FRAME_MS = { foil: 3500, living: 6000 };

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
  const playback = useRef({ visible: false, running: false });
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const vector = scene.id === "certificate";

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    // Leaving the nearby viewport releases the view and its backing store.
    const proximity = observeVisibility(node, setNear, { rootMargin: "120px" });
    const viewport = observeVisibility(node, setVisible, { threshold: .05 });
    return () => { proximity(); viewport(); };
  }, []);

  useEffect(() => {
    const inView = visible && enabled && !suspended;
    const play = inView && running && !reduced;
    playback.current = { visible: inView, running: play };
    // A scene selected while paused needs its first frame before it can freeze.
    controller.current?.setActive(play || (inView && !host.current?.dataset.live));
  }, [visible, running, reduced, enabled, suspended]);

  useEffect(() => {
    const node = host.current;
    const layer = surface.current;
    if (!node || !layer || !near || vector || suspended || !enabled) return;
    let generation = 0;
    let deadline: ReturnType<typeof setTimeout>;

    function release() {
      generation++;
      clearTimeout(deadline);
      controller.current?.destroy();
      controller.current = null;
      if (node) {
        delete node.dataset.live;
        delete node.dataset.engine;
      }
    }

    function start(engine: "foil" | "living") {
      if (!node || !layer) return;
      const attempt = ++generation;
      node.dataset.engine = engine;
      const fail = () => {
        if (generation !== attempt) return;
        release();
        if (engine === "foil") start("living");
        // The original still stays visible if neither engine can draw.
      };
      deadline = setTimeout(fail, FIRST_FRAME_MS[engine]);
      (engine === "foil" ? loadFoil() : loadLiving()).then(module => {
        if (generation !== attempt) return;
        const view = module.mountScene(node, layer, {
          scene: scene.id,
          onLive() {
            if (generation !== attempt) return;
            clearTimeout(deadline);
            node.dataset.live = "true";
            controller.current?.setActive(playback.current.running);
          },
          onFail: fail,
        });
        if (generation !== attempt) { view.destroy(); return; }
        controller.current = view;
        view.setActive(playback.current.running || (playback.current.visible && !node.dataset.live));
      }).catch(fail);
    }

    start(FOIL_SCENES.has(scene.id) ? "foil" : "living");
    return release;
  }, [near, scene.id, reduced, vector, suspended, enabled]);

  return <div ref={host} className={styles.surface} data-motion-stage data-scene={scene.id} data-running={running && visible && enabled && !suspended} role="img" aria-label={`${scene.name}. ${scene.detail}`}>
    {!vector && <div className={styles.fallback}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/foil/stills/${scene.id}.webp`} width={1440} height={900} alt="" loading="lazy" decoding="async" draggable={false} />
    </div>}
    <div className={styles.sceneFrame} style={{ "--scene-aspect": scene.aspect } as CSSProperties}>
      {vector ? <ArsenalCredentialEdition running={running && visible && enabled && !suspended && !reduced} /> :
      <div ref={surface} className={styles.gpu} aria-hidden="true" />
      }
    </div>
  </div>;
}

export function ArsenalCrystalVault() {
  const { pageVisible, reduced } = useMotionPreference();
  const [paused, setPaused] = useState(false);
  return <div className={styles.standalone} aria-label="Arsenal crystal vault sculpture">
    <MotionSurface scene={SCENES[1]} running={pageVisible && !paused && !reduced} reduced={reduced} enabled={pageVisible} />
    <button type="button" className={styles.sculpturePause} disabled={reduced} onClick={() => setPaused(value => !value)} aria-label={reduced ? "Still view" : paused ? "Resume crystal vault animation" : "Pause crystal vault animation"}><ControlIcon name={paused || reduced ? "play" : "pause"} /></button>
  </div>;
}

export default function ArsenalMotionTheater() {
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const elapsed = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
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

  const selector = <div className={styles.scenes} role="group" aria-label="Choose an Arsenal animation"
    onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
      const current = buttons.indexOf(event.target as HTMLButtonElement);
      const index = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : event.key === "ArrowLeft" ? (current + buttons.length - 1) % buttons.length
        : event.key === "ArrowRight" ? (current + 1) % buttons.length : null;
      if (index === null) return;
      event.preventDefault();
      select(index);
      buttons[index].focus({ preventScroll: true });
    }}>
    {SCENES.map((item, index) => <button type="button" key={item.id} onClick={() => select(index)} aria-pressed={selected === index} aria-label={`${item.label} · ${item.name}`}><SceneIcon scene={item.id} /><span>{item.label}</span></button>)}
  </div>;
  const sample = scene.id === "certificate" && <a href="/media/zen-ai-co-credential.pdf" target="_blank" rel="noopener noreferrer">View sample PDF <span aria-hidden="true">↗</span></a>;
  return <section ref={root} className={styles.theater} aria-label="Arsenal live animation collection" data-first-scene="globe" data-second-scene="vault"
    onTouchStart={event => {
      const point = event.touches[0];
      touch.current = event.touches.length === 1 && (event.target as Element).closest("[data-motion-stage]")
        ? { x: point.clientX, y: point.clientY } : null;
    }}
    onTouchCancel={() => { touch.current = null; }}
    onTouchEnd={event => {
      const start = touch.current;
      touch.current = null;
      if (!start || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > 1.5 * Math.abs(dy)) select(selected + (dx < 0 ? 1 : -1));
    }}
    onFocusCapture={event => setFocused((event.target as HTMLElement).matches(":focus-visible"))}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false); }}>
    <header className={styles.header}>
      <div aria-live={cycling ? "off" : "polite"} aria-atomic="true"><small>0{selected + 1} / 06</small><h4>{scene.name}</h4></div>
      <button type="button" onClick={() => setExpanded(true)} aria-label="Expand Arsenal animation"><ControlIcon name="expand" /></button>
    </header>
    <MotionSurface scene={scene} running={motion && visible && !expanded} reduced={reduced} suspended={expanded} enabled={pageVisible} />
    <div className={styles.caption}><span>{scene.detail}</span>{sample}</div>
    {selector}
    <footer className={styles.footer}>
      <button type="button" onClick={() => select(selected - 1)} aria-label="Previous Arsenal animation"><ControlIcon name="previous" /></button>
      <button type="button" className={styles.pause} disabled={reduced} onClick={() => { setPaused(value => !value); setFocused(false); }} aria-label={reduced ? "Still view" : paused ? "Resume Arsenal animations" : "Pause Arsenal animations"}><ControlIcon name={paused || reduced ? "play" : "pause"} /><span>{reduced ? "Still view" : paused ? "Play" : "Pause"}</span></button>
      <button type="button" onClick={() => select(selected + 1)} aria-label="Next Arsenal animation"><ControlIcon name="next" /></button>
      <div className={styles.progress} aria-hidden="true"><i /></div><span className={styles.loop}>{reduced ? "Still collection" : cycling ? "10s per scene" : "Auto-advance off"}</span>
    </footer>
    <dialog ref={dialog} className={styles.viewer} aria-labelledby="arsenal-motion-title" onCancel={event => { event.preventDefault(); setExpanded(false); }} onClose={() => setExpanded(false)} onClick={event => { if (event.target === event.currentTarget) setExpanded(false); }}>
      <header className={styles.viewerHeader}><div><small>THE ARSENAL COLLECTION</small><h4 id="arsenal-motion-title">{scene.name}</h4></div><button type="button" onClick={() => setExpanded(false)} aria-label="Close Arsenal animation"><ControlIcon name="close" /></button></header>
      {expanded && <MotionSurface scene={scene} running={motion} reduced={reduced} enabled={pageVisible} />}
      <p className={styles.detail}>{scene.detail}{sample}</p>
      {selector}
      <footer className={styles.viewerFooter}><button type="button" onClick={() => select(selected - 1)}><ControlIcon name="previous" /> Previous</button><button type="button" disabled={reduced} onClick={() => setPaused(value => !value)}><ControlIcon name={paused || reduced ? "play" : "pause"} />{reduced ? "Still view" : paused ? "Play" : "Pause"}</button><button type="button" onClick={() => select(selected + 1)}>Next <ControlIcon name="next" /></button></footer>
    </dialog>
  </section>;
}
