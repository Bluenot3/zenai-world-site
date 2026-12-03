"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import styles from "./pioneer-outcomes.module.css";

const views = [
  { id: "map", label: "Pioneer map", section: "map" },
  { id: "outcomes", label: "Timeline & outcomes", section: "growth" },
  { id: "atlas", label: "Access Atlas", section: null },
  { id: "geography", label: "3D U.S. explorer", section: null },
] as const;
type View = (typeof views)[number]["id"];

function readView(): View {
  const hash = window.location.hash.slice(1);
  return views.find(view => view.id === hash)?.id ?? "map";
}

export default function PioneerExplorer() {
  const [view, setView] = useState<View>("map");
  const [loaded, setLoaded] = useState({ atlas: false, geography: false });
  const [geographyError, setGeographyError] = useState(false);
  const outcomeFrame = useRef<HTMLIFrameElement>(null);
  const geographyFrame = useRef<HTMLIFrameElement>(null);
  const activeView = useRef<View>("map");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const isOutcomes = view === "map" || view === "outcomes";

  function selectView(next: View) {
    activeView.current = next;
    setView(next);
    if (next === "atlas" || next === "geography") {
      setLoaded(previous => ({ ...previous, [next]: true }));
    }
  }

  function navigateOutcomes() {
    const section = views.find(item => item.id === activeView.current)?.section;
    if (section) outcomeFrame.current?.contentWindow?.postMessage({ pioneer: "section", section }, window.location.origin);
  }

  useEffect(() => {
    selectView(readView());
    const onHash = () => selectView(readView());
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !event.data || typeof event.data !== "object") return;
      if (event.source === outcomeFrame.current?.contentWindow && event.data.pioneer === "ready") navigateOutcomes();
      if (event.source === geographyFrame.current?.contentWindow) {
        if (event.data.gc === "close") {
          window.history.replaceState(null, "", "#outcomes");
          selectView("outcomes");
          tabRefs.current[1]?.focus();
        }
        if (event.data.gc === "error") setGeographyError(true);
        if (event.data.gc === "ready") {
          setGeographyError(false);
          geographyFrame.current?.contentWindow?.postMessage({ gc: "pause", v: activeView.current !== "geography" }, window.location.origin);
        }
      }
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  useEffect(() => {
    navigateOutcomes();
    geographyFrame.current?.contentWindow?.postMessage({ gc: "pause", v: view !== "geography" }, window.location.origin);
  }, [view]);

  function activate(next: View) {
    window.history.replaceState(null, "", `#${next}`);
    selectView(next);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const nextIndex = event.key === "ArrowRight" ? (index + 1) % views.length
      : event.key === "ArrowLeft" ? (index + views.length - 1) % views.length
      : event.key === "Home" ? 0 : event.key === "End" ? views.length - 1 : null;
    if (nextIndex === null) return;
    event.preventDefault();
    activate(views[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return <div className={styles.workspace}>
    <div className={styles.viewBar}>
      <div className={styles.tabs} role="tablist" aria-label="Pioneer views">
        {views.map((item, index) => <button key={item.id} ref={node => { tabRefs.current[index] = node; }}
          id={`pioneer-tab-${item.id}`} type="button" role="tab" aria-selected={view === item.id}
          aria-controls={item.section ? "pioneer-panel-outcomes" : `pioneer-panel-${item.id}`}
          tabIndex={view === item.id ? 0 : -1} onClick={() => activate(item.id)} onKeyDown={event => onTabKey(event, index)}>
          {item.label}
        </button>)}
      </div>
      <a className={styles.fullView} href={isOutcomes ? `/pioneer-outcomes/explorer.html?section=${view === "map" ? "map" : "growth"}` : view === "atlas" ? "/pioneer-outcomes/data#why" : "/pioneer-outcomes/growth-explorer?chapter=reach"} target="_blank" rel="noopener noreferrer">Open full view</a>
    </div>
    <section id="pioneer-panel-outcomes" className={styles.panel} role="tabpanel" aria-labelledby={`pioneer-tab-${isOutcomes ? view : "map"}`} hidden={!isOutcomes}>
      <iframe ref={outcomeFrame} className={styles.explorer} src="/pioneer-outcomes/explorer.html?section=map" onLoad={navigateOutcomes}
        title="AI Pioneer map, cohort timeline and outcomes: original modeled-record explorer" />
    </section>
    <section id="pioneer-panel-atlas" className={styles.panel} role="tabpanel" aria-labelledby="pioneer-tab-atlas" hidden={view !== "atlas"}>
      {loaded.atlas && <iframe className={styles.explorer} src="/pioneer-outcomes/data#why" title="U.S. Youth Access Atlas and animated infographics" />}
    </section>
    <section id="pioneer-panel-geography" className={styles.panel} role="tabpanel" aria-labelledby="pioneer-tab-geography" hidden={view !== "geography"}>
      {geographyError && <div className={styles.renderNotice} role="status">This browser cannot display the 3D view. <button type="button" onClick={() => activate("map")}>Open the Pioneer map</button><button type="button" onClick={() => activate("atlas")}>Open the Access Atlas</button></div>}
      {loaded.geography && <iframe ref={geographyFrame} className={styles.explorer} src="/pioneer-outcomes/growth-explorer?chapter=reach&look=observatory" title="Genesis Continuum: detailed interactive U.S. map and program reach" allow="fullscreen" />}
    </section>
  </div>;
}
