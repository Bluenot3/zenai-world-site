"use client";

export function SkipToContent() {
  return <a className="zen-skip-link" href="#zen-main-content" onClick={event => {
    const main = document.getElementById("zen-main-content");
    const target = main?.querySelector<HTMLElement>("h1, iframe") ?? main;
    if (!target) return;
    event.preventDefault();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }}>Skip to main content</a>;
}
