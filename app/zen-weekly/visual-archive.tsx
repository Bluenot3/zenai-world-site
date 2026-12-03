"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { trackZenSiteEvent } from "../site-analytics";
import type { ZenPublicationVisual } from "./publication";
import type { ZenWeeklyVisualCollection } from "./publication.server";
import styles from "./zen-weekly.module.css";
import {IssueCover} from "./issue-cover";
import {acquirePublicationScrollLock} from "./scroll-lock";

type VisualFilter = "all" | "cover" | "infographic" | "artwork";

function visualLabel(visual: ZenPublicationVisual) {
  if (visual.role === "cover") return "Cover";
  if (visual.role === "infographic") return "Infographic";
  return "Issue artwork";
}

function issueLabel(visual: ZenPublicationVisual) {
  const number = visual.editionNumber || visual.issueTitle.match(/\bissue\s*#?\s*(\d{1,6})\s*$/i)?.[1];
  return number ? `Issue ${number}` : "ZEN Weekly";
}

export function ZenWeeklyVisualArchive({ collection: initial }: { collection: ZenWeeklyVisualCollection }) {
  const [collection, setCollection] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const filter = collection.filter as VisualFilter;
  const items = collection.items;
  const collectionRef = useRef(collection);
  const requestRef = useRef<AbortController | null>(null);
  collectionRef.current = collection;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const releaseScrollLock = useRef<(()=>void)|null>(null);

  useEffect(() => { setCollection(initial); }, [initial]);

  useEffect(() => {
    trackZenSiteEvent("zen_weekly_archive_view", {
      visual_count: items.length,
    });
  }, [items.length]);

  const filteredItems = useMemo(() => items, [items]);
  const refresh = useCallback(async (nextFilter?: VisualFilter, nextPage?: number, manual = false) => {
    if (dialogRef.current?.open) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    const current = collectionRef.current;
    const requestedFilter = nextFilter || current.filter;
    const page = nextPage || current.page;
    setPending(true);
    setError("");
    try {
      const query = new URLSearchParams({ filter: requestedFilter, pages: String(page) });
      const response = await fetch(`/zen-weekly/media?${query}`, { cache: "no-store", signal: request.signal });
      if (!response.ok) throw new Error("The collection could not be refreshed. The last available images remain visible.");
      const data = await response.json() as ZenWeeklyVisualCollection;
      if (!Array.isArray(data.items) || !data.counts || !data.available) throw new Error("The collection is temporarily unavailable.");
      if (request.signal.aborted) return;
      setCollection(data);
      setSelectedIndex(null);
      if (manual || nextFilter || nextPage) {
        const url = new URL(location.href);
        if (requestedFilter === "all") url.searchParams.delete("visual"); else url.searchParams.set("visual", requestedFilter);
        if (page > 1) url.searchParams.set("visualPage", String(page)); else url.searchParams.delete("visualPage");
        url.hash = "visual-archive";
        history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
      }
    } catch (reason) {
      if (!request.signal.aborted) setError(reason instanceof Error ? reason.message : "The collection could not be refreshed.");
    } finally { if (!request.signal.aborted) setPending(false); }
  }, []);

  useEffect(() => {
    const update = () => { if (!document.hidden) void refresh(); };
    const timer = window.setInterval(update, 60_000);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => { clearInterval(timer); requestRef.current?.abort(); window.removeEventListener("focus", update); document.removeEventListener("visibilitychange", update); };
  }, [refresh]);
  const activeItem = selectedIndex === null ? null : filteredItems[selectedIndex] ?? null;

  const openAt = useCallback((index: number) => {
    const item = filteredItems[index];
    const dialog = dialogRef.current;
    if (!item || !dialog || dialog.open) return;
    setSelectedIndex(index);
    setZoom(1);
    setStatus("");
    if(!releaseScrollLock.current)releaseScrollLock.current=acquirePublicationScrollLock(document.body);
    dialog.showModal();
    history.replaceState(null, "", `${location.pathname}${location.search}#art-${item.id}`);
    trackZenSiteEvent("zen_weekly_art_open", {
      issue_id: item.issueId,
      artwork_role: item.role,
    });
  }, [filteredItems]);

  useEffect(() => {
    let id = "";
    try { id = decodeURIComponent(location.hash.replace(/^#art-/, "")); } catch { return; }
    if (!id) return;
    const index = filteredItems.findIndex((item) => item.id === id);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => openAt(index));
    return () => cancelAnimationFrame(frame);
  }, [filteredItems, openAt]);

  useEffect(() => {
    return () => { releaseScrollLock.current?.();releaseScrollLock.current=null; };
  }, []);

  function closeViewer() {
    dialogRef.current?.close();
    releaseScrollLock.current?.();releaseScrollLock.current=null;
  }

  function handleClose() {
    releaseScrollLock.current?.();releaseScrollLock.current=null;
    history.replaceState(null, "", `${location.pathname}${location.search}`);
    if (selectedIndex !== null) triggerRefs.current[selectedIndex]?.focus();
    setZoom(1);
  }

  function step(direction: -1 | 1) {
    if (selectedIndex === null || !filteredItems.length) return;
    const nextIndex = (selectedIndex + direction + filteredItems.length) % filteredItems.length;
    setSelectedIndex(nextIndex);
    setZoom(1);
    setStatus("");
    const item = filteredItems[nextIndex];
    history.replaceState(null, "", `${location.pathname}${location.search}#art-${item.id}`);
  }

  async function copyArtworkLink() {
    if (!activeItem) return;
    const link = `${location.origin}${location.pathname}${location.search}#art-${activeItem.id}`;
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Artwork link copied");
      trackZenSiteEvent("zen_weekly_share", {
        issue_id: activeItem.issueId,
        share_kind: "artwork_copy",
      });
    } catch {
      setStatus("Copy unavailable in this browser");
    }
  }

  return (
    <div className={styles.visualArchiveExperience}>
      <div className={styles.collectionStatus}>
        <p><span className={styles.liveDot} aria-hidden="true" />{collection.available ? "Connected to the published record" : "Article images temporarily unavailable"}<small>{collection.issueCount} editions · {collection.counts.all || 0} visuals{collection.complete ? "" : " · partial collection"}</small></p>
        <button type="button" onClick={() => refresh(undefined, undefined, true)} disabled={pending}>{pending ? "Checking the record…" : "Refresh collection ↻"}</button>
      </div>
      <div className={styles.visualFilters} aria-label="Filter visual archive">
        {([
          ["all", "All visuals"],
          ["cover", "Covers"],
          ["infographic", "Infographics"],
          ["artwork", "Issue artwork"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            disabled={pending}
            onClick={() => refresh(value, 1, true)}
          >
            {label} <span className={styles.filterCount}>{collection.counts[value] || 0}</span>
          </button>
        ))}
      </div>

      <div className={styles.collectionFeedback} role="status" aria-live="polite">{error || (pending ? "Checking published articles for images…" : `${collection.total} ${collection.total === 1 ? "visual" : "visuals"} in this collection. New article images are checked automatically.`)}</div>
      {filteredItems.length ? (
        <div className={styles.visualLedger}>
          {filteredItems.map((visual, index) => (
            <figure className={styles.visualSpecimen} key={`${filter}-${visual.id}`}>
              <button
                ref={(node) => { triggerRefs.current[index] = node; }}
                type="button"
                onClick={() => openAt(index)}
                aria-label={`Open ${visualLabel(visual)} from ${issueLabel(visual)}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <IssueCover src={visual.url} alt={visual.alt} visual/>
                <span className={styles.visualSerial}>FIG. {String(index+1).padStart(2,"0")} <span aria-hidden="true">↗</span></span>
              </button>
              <figcaption>
                <span>{visualLabel(visual)} · {issueLabel(visual)}</span>
                <strong>{visual.caption || visual.alt || visual.issueTitle}</strong>
                <Link href={visual.issuePath}>Read the source issue ↗</Link>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className={styles.collectionEmpty}><h3>{collection.available ? "No published visuals in this collection yet" : "The image collection is reconnecting"}</h3><p>{collection.available ? "Published covers and article illustrations appear here automatically. Infographics are grouped using their published descriptions." : "Published articles remain available below. Try refreshing the collection in a moment."}</p><button type="button" onClick={() => refresh("all", 1, true)}>Browse all visuals →</button></div>
      )}

      {collection.hasNext ? <button className={styles.loadVisuals} type="button" disabled={pending} onClick={() => refresh(filter, collection.page + 1, true)}>{pending ? "Loading…" : `Explore more visuals · ${filteredItems.length} of ${collection.total}`}</button> : null}
      <dialog
        ref={dialogRef}
        className={`${styles.lightbox} ${styles.visualArchiveDialog}`}
        aria-label={activeItem ? `${visualLabel(activeItem)} from ${issueLabel(activeItem)}` : "ZEN Weekly artwork viewer"}
        onClose={handleClose}
        onKeyDown={(event) => {
          if(zoom>1)return;
          if(event.key==="ArrowLeft"){event.preventDefault();step(-1);}
          if(event.key==="ArrowRight"){event.preventDefault();step(1);}
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeViewer();
        }}
      >
        {activeItem ? (
          <div className={styles.visualViewerFrame}>
            <header className={styles.visualViewerHeader}>
              <div>
                <span>{visualLabel(activeItem)} · {issueLabel(activeItem)}</span>
                <strong>{activeItem.caption || activeItem.issueTitle}</strong>
              </div>
              <div className={styles.visualViewerActions}>
                <button type="button" onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom <= 1} aria-label="Zoom out">−</button>
                <output aria-live="polite">{Math.round(zoom * 100)}%</output>
                <button type="button" onClick={() => setZoom((value) => Math.min(3.5, value + 0.5))} disabled={zoom >= 3.5} aria-label="Zoom in">+</button>
                <button type="button" onClick={copyArtworkLink}>Copy link</button>
                <button type="button" onClick={closeViewer} aria-label="Close artwork viewer">Close</button>
              </div>
            </header>
            <div className={styles.visualViewerStage} tabIndex={0} aria-label="Zoomable artwork area">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeItem.url}
                alt={activeItem.alt}
                data-zoomed={zoom > 1}
                style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined}
              />
            </div>
            <footer className={styles.visualViewerFooter}>
              <button type="button" onClick={() => step(-1)} aria-label="Previous artwork">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8" /></svg>
                Previous
              </button>
              <div>
                {activeItem.credit ? <span>Credit · {activeItem.credit}</span> : null}
                {activeItem.provenanceUrl ? (
                  <a href={activeItem.provenanceUrl} target="_blank" rel="noopener noreferrer">Provenance record ↗</a>
                ) : null}
                {activeItem.chain || activeItem.contract || activeItem.tokenId ? (
                  <small>{[activeItem.chain, activeItem.contract, activeItem.tokenId].filter(Boolean).join(" · ")}</small>
                ) : null}
                <a href={activeItem.url} target="_blank" rel="noopener noreferrer">Open original artwork ↗</a>
                <Link href={activeItem.issuePath}>Read issue</Link>
              </div>
              <button type="button" onClick={() => step(1)} aria-label="Next artwork">
                Next
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg>
              </button>
            </footer>
            <span className={styles.srOnly} aria-live="polite">{status}</span>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
