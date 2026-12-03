"use client";

import { useEffect, useState } from "react";
import { trackZenSiteEvent } from "../site-analytics";
import {articleReadingProgress} from "./editorial";

import styles from "./zen-weekly.module.css";

type ArticleToolsProps = {
  canonicalUrl: string;
  issueId: string;
  title: string;
};

export function ArticleTools({ canonicalUrl, issueId, title }: ArticleToolsProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [showLink, setShowLink] = useState(false);

  useEffect(() => {
    trackZenSiteEvent("zen_weekly_issue_open", { issue_id: issueId });

    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame=0;
        const body=document.getElementById("weekly-reading-content");
        if(!body)return;
        const bounds=body.getBoundingClientRect();
        setProgress(articleReadingProgress(window.scrollY,bounds.top+window.scrollY,bounds.bottom+window.scrollY,window.innerHeight));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(update):null;
    const body=document.getElementById("weekly-reading-content");if(body)observer?.observe(body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [issueId]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      trackZenSiteEvent("zen_weekly_share", { issue_id: issueId, share_kind: "copy" });
      setStatus("Canonical link copied");
      setShowLink(false);
    } catch {
      setStatus("Select and copy the permanent link below.");
      setShowLink(true);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: canonicalUrl });
        trackZenSiteEvent("zen_weekly_share", { issue_id: issueId, share_kind: "web_share" });
        setStatus("Share sheet opened");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy();
  };

  return (
    <div className={styles.articleTools}>
      <div className={styles.toolButtons}>
        <button type="button" onClick={share} aria-label={`Share ${title}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 12.8 15.8 8m-7.3 3.2 7.3 4.4M18 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" /></svg>
          Share
        </button>
        <button type="button" onClick={copy}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 8.5h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm-4 7H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" /></svg>
          Copy link
        </button>
        <button type="button" onClick={()=>window.print()} aria-label="Print this article">Print ↗</button>
      </div>
      <div className={styles.progressRail} aria-label={`Reading progress ${Math.round(progress)} percent`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <span className={styles.toolStatus} role="status" aria-live="polite">{status}</span>
      {showLink?<label className={styles.copyFallback}>Permanent link<input readOnly value={canonicalUrl} onFocus={event=>event.currentTarget.select()}/></label>:null}
    </div>
  );
}
