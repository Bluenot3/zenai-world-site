"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeMediaChange } from "../lib/browser-lifecycle";
import styles from "./inline-loop.module.css";

export type LoopSource = { src: string; type: "video/mp4" | "video/webm" };

export function InlineLoop({
  id, sources, poster, width, height, label, hasAudio = false, desktopOnly = false,
}: {
  id: string;
  sources: readonly LoopSource[];
  poster: string;
  width: number;
  height: number;
  label: string;
  hasAudio?: boolean;
  desktopOnly?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const allowed = useRef(false);
  const manual = useRef(false);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playbackAllowed, setPlaybackAllowed] = useState(!desktopOnly);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    media.defaultMuted = true;
    media.muted = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const widthQuery = matchMedia("(min-width: 900px)");
    let inView = typeof IntersectionObserver === "undefined";
    const supportsWidth = () => !desktopOnly || widthQuery.matches;
    const sync = () => {
      allowed.current = supportsWidth() && !document.hidden && inView;
      if (!allowed.current || (motion.matches && !manual.current)) {
        media.pause();
        media.muted = true;
        if (!allowed.current) manual.current = false;
        return;
      }
      if (!userPaused.current) void media.play().catch(() => {});
    };
    const resize = () => { setPlaybackAllowed(supportsWidth()); sync(); };
    const motionChange = () => { manual.current = false; sync(); };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    }, { threshold: 0.2 });
    observer?.observe(media);
    const stopMotion = subscribeMediaChange(motion, motionChange);
    const stopWidth = subscribeMediaChange(widthQuery, resize);
    document.addEventListener("visibilitychange", sync);
    resize();
    return () => {
      observer?.disconnect();
      stopMotion();
      stopWidth();
      document.removeEventListener("visibilitychange", sync);
      media.pause();
    };
  }, [desktopOnly]);

  async function toggleMotion() {
    const media = video.current;
    if (!media || !allowed.current) return;
    if (!media.paused) {
      userPaused.current = true;
      media.pause();
      return;
    }
    userPaused.current = false;
    manual.current = true;
    try { await media.play(); }
    catch { manual.current = false; }
  }

  async function toggleSound() {
    const media = video.current;
    if (!media || !allowed.current) return;
    if (!media.muted) { media.muted = true; return; }
    manual.current = true;
    userPaused.current = false;
    media.muted = false;
    try { await media.play(); }
    catch { media.muted = true; manual.current = false; }
  }

  return (
    <div className={styles.window} style={{ aspectRatio: `${width} / ${height}` }} data-inline-loop>
      <video
        ref={video} id={id} width={width} height={height} poster={poster}
        muted loop playsInline preload="none" aria-label={label}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setFailed(true); }}
        onVolumeChange={event => setMuted(event.currentTarget.muted)}
      >
        {sources.map(source => <source key={source.src} {...source} />)}
      </video>
      {playbackAllowed && !failed && (
        <div className={styles.controls}>
          <button type="button" onClick={toggleMotion} aria-controls={id}
            aria-label={playing ? "Pause motion" : "Resume motion"}
            title={playing ? "Pause motion" : "Resume motion"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
              {playing ? <path d="M9 6v12M15 6v12"/> : <path d="m9 6 9 6-9 6z"/>}
            </svg>
          </button>
          {hasAudio && (
            <button type="button" onClick={toggleSound} aria-controls={id} aria-pressed={!muted}
              aria-label={muted ? "Turn sound on" : "Mute sound"} title={muted ? "Turn sound on" : "Mute sound"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9h4l5-4v14l-5-4H4z"/>
                {muted ? <path d="m16 10 4 4m0-4-4 4"/> : <path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>}
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
