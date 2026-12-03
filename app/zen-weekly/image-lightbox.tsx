"use client";

import { useEffect, useId, useRef, useState } from "react";

import styles from "./zen-weekly.module.css";
import BrandMark from "../components/zen/BrandMark";
import {acquirePublicationScrollLock} from "./scroll-lock";

type ImageLightboxProps = {
  src: string;
  alt: string;
  caption?: string | null;
  priority?: boolean;
  className?: string;
};

export function ImageLightbox({
  src,
  alt,
  caption,
  priority = false,
  className,
}: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const releaseScrollLock = useRef<(()=>void)|null>(null);
  const captionId = useId();
  const [zoom, setZoom] = useState(1);
  const [failed,setFailed]=useState(false);
  const [orientation,setOrientation]=useState("landscape");
  useEffect(()=>{setFailed(false);},[src]);

  useEffect(() => {
    return () => {
      releaseScrollLock.current?.();releaseScrollLock.current=null;
    };
  }, []);

  function openViewer() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if(!releaseScrollLock.current)releaseScrollLock.current=acquirePublicationScrollLock(document.body);
    dialog.showModal();
    setZoom(1);
  }

  function closeViewer() {
    dialogRef.current?.close();
    releaseScrollLock.current?.();releaseScrollLock.current=null;
  }

  function handleClose() {
    releaseScrollLock.current?.();releaseScrollLock.current=null;
    triggerRef.current?.focus();
    setZoom(1);
  }

  const viewerLabel = caption || alt || "Expanded ZEN Weekly image";

  return (
    <>
      <button
        ref={triggerRef}
        className={`${styles.imageExpandTrigger} ${className ?? ""}`}
        type="button"
        onClick={openViewer}
        disabled={failed}
        data-orientation={orientation}
        aria-label={`Expand image: ${viewerLabel}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {failed?<span className={styles.mediaFallback}><BrandMark tone="light" size={56}/><strong>Artwork temporarily unavailable</strong><small>The original image source is linked below.</small></span>:<img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={()=>setFailed(true)}
          onLoad={event=>{const image=event.currentTarget;setOrientation(image.naturalHeight>image.naturalWidth*1.1?"portrait":image.naturalWidth>image.naturalHeight*1.1?"landscape":"square");}}
        />}
        {!failed?<span className={styles.imageExpandHint} aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" />
          </svg>
          View image
        </span>:null}
      </button>
      {failed?<a className={styles.originalImageLink} href={src} target="_blank" rel="noopener noreferrer">Open original image source ↗</a>:null}

      <dialog
        ref={dialogRef}
        className={styles.lightbox}
        aria-label={viewerLabel}
        aria-describedby={caption ? captionId : undefined}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeViewer();
        }}
      >
        <div className={styles.lightboxFrame}>
          <button className={styles.lightboxClose} type="button" onClick={closeViewer} aria-label="Close image viewer">
            <span aria-hidden="true">×</span>
          </button>
          <div className={styles.lightboxZoom} aria-label="Image zoom controls">
            <button type="button" onClick={() => setZoom((value) => Math.max(1, value - 0.5))} disabled={zoom <= 1} aria-label="Zoom out">−</button>
            <output aria-live="polite">{Math.round(zoom * 100)}%</output>
            <button type="button" onClick={() => setZoom((value) => Math.min(3.5, value + 0.5))} disabled={zoom >= 3.5} aria-label="Zoom in">+</button>
            <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1}>Reset</button>
          </div>
          <div className={styles.lightboxStage} tabIndex={0} aria-label="Zoomable image area">
          {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.lightboxImage} src={src} alt={alt} loading="lazy" decoding="async" data-zoomed={zoom > 1} style={zoom > 1 ? { width: `${zoom * 100}%` } : undefined} />
          </div>
          <div className={styles.lightboxMeta}>{caption ? <p className={styles.lightboxCaption} id={captionId}>{caption}</p> : null}<a href={src} target="_blank" rel="noopener noreferrer">Open original image ↗</a></div>
        </div>
      </dialog>
    </>
  );
}
