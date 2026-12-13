"use client";

import { useEffect } from "react";
import { subscribeMediaChange } from "../lib/browser-lifecycle";

export default function HomeEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".home-refined");
    if (!root) return;
    // Honor previously published links to the old business section.
    function routeBusinessHash() {
      // The live Solutions section owns this anchor when it is on the page.
      if (location.hash === "#what-zen-delivers" && document.getElementById("what-zen-delivers")) return;
      if (["#solutions", "#business", "#businesses", "#business-solutions", "#what-zen-delivers"].includes(location.hash.toLowerCase())) {
        location.replace("/business-solutions" + location.search);
      }
    }
    routeBusinessHash();
    window.addEventListener("hashchange", routeBusinessHash);
    // Keep the changing value local to the meter, never inherited by the page.
    const meter = root.querySelector<HTMLElement>(".reading-progress span");
    const links = [...root.querySelectorAll<HTMLAnchorElement>('.desktop-nav a[href^="#"]')];
    const sections = links.map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const progress = String(distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0);
      let active: HTMLAnchorElement | undefined;
      // Read layout before changing styles, and measure each section once.
      for (const { link, section } of sections) {
        const bounds = section?.getBoundingClientRect();
        if (bounds && bounds.top <= 160 && bounds.bottom > 160) active = link;
      }
      meter?.style.setProperty("--reading-progress", progress);
      links.forEach(link => {
        if (active === link && link.getAttribute("aria-current") !== "location") link.setAttribute("aria-current", "location");
        else if (active !== link && link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
      });
    };
    const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(update); };
    const visibility = () => {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else schedule();
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(root);
    return () => {
      window.removeEventListener("hashchange", routeBusinessHash);
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".site-shell");
    if (!root || !("IntersectionObserver" in window)) return;
    const scopes = [...root.querySelectorAll<HTMLElement>("[data-motion-scope]")];
    const motion = new IntersectionObserver(entries => {
      for (const entry of entries) (entry.target as HTMLElement).dataset.motionVisible = String(entry.isIntersecting);
    }, { rootMargin: "160px 0px" });
    scopes.forEach(scope => motion.observe(scope));
    const onVisibility = () => { root.dataset.pageHidden = String(document.hidden); };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    // All content is visible by default, including with JavaScript disabled.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          reveal.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -5% 0px", threshold: .04 });
    const elements = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    const finishReveal = (event: TransitionEvent) => {
      if (event.propertyName !== "opacity" || !(event.target instanceof HTMLElement)) return;
      if (event.target.classList.contains("is-revealed")) event.target.classList.remove("reveal-pending");
    };
    root.addEventListener("transitionend", finishReveal);
    // Read all positions before applying classes to avoid repeated layout at startup.
    if (!reducedMotion.matches) {
      const pending = elements.filter(element => element.getBoundingClientRect().top >= window.innerHeight);
      for (const element of pending) {
        const siblings = [...(element.parentElement?.children ?? [])].filter(child => child.hasAttribute("data-reveal"));
        element.style.setProperty("--reveal-delay", `${Math.min(Math.max(siblings.indexOf(element), 0), 3) * 65}ms`);
        element.classList.add("reveal-pending");
      }
      elements.forEach(element => reveal.observe(element));
    }
    const showContent = () => { if (reducedMotion.matches) elements.forEach(element => element.classList.remove("reveal-pending")); };
    const unsubscribe = subscribeMediaChange(reducedMotion, showContent);
    return () => {
      motion.disconnect(); reveal.disconnect();
      root.removeEventListener("transitionend", finishReveal);
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribe();
      elements.forEach(element => element.classList.remove("reveal-pending"));
    };
  }, []);

  useEffect(() => {
    // One scheduled frame per pointer update; no render loop, sensors, or mobile tilt.
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!preference.matches) return;
    const surfaces = [...document.querySelectorAll<HTMLElement>(".site-shell [data-optical]")];
    let activeReset: (() => void) | undefined;
    const resetActive = () => activeReset?.();
    const removers = surfaces.map(surface => {
      let frame = 0;
      let bounds: DOMRect | undefined;
      let x = 0, y = 0;
      const reset = () => {
        if (!bounds && !frame) return;
        if (activeReset === reset) activeReset = undefined;
        cancelAnimationFrame(frame); frame = 0; bounds = undefined;
        delete surface.dataset.opticalActive;
        surface.style.removeProperty("--optical-x");
        surface.style.removeProperty("--optical-y");
        surface.style.removeProperty("--light-x");
        surface.style.removeProperty("--light-y");
      };
      const enter = () => {
        if (!preference.matches || surface.closest('[data-bento-paused="true"]')) return;
        resetActive();
        activeReset = reset;
        bounds = surface.getBoundingClientRect();
        surface.dataset.opticalActive = "true";
      };
      const move = (event: PointerEvent) => {
        if (!preference.matches || event.pointerType !== "mouse" || !bounds || surface.closest('[data-bento-paused="true"]')) return;
        x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
        if (!frame) frame = requestAnimationFrame(() => {
          surface.style.setProperty("--optical-x", `${(-y * 3.5).toFixed(2)}deg`);
          surface.style.setProperty("--optical-y", `${(x * 3.5).toFixed(2)}deg`);
          surface.style.setProperty("--light-x", `${(50 + x * 35).toFixed(1)}%`);
          surface.style.setProperty("--light-y", `${(50 + y * 35).toFixed(1)}%`);
          frame = 0;
        });
      };
      surface.addEventListener("pointerenter", enter, { passive: true });
      surface.addEventListener("pointermove", move, { passive: true });
      surface.addEventListener("pointerleave", reset);
      surface.addEventListener("pointercancel", reset);
      return () => {
        reset();
        surface.removeEventListener("pointerenter", enter);
        surface.removeEventListener("pointermove", move);
        surface.removeEventListener("pointerleave", reset);
        surface.removeEventListener("pointercancel", reset);
      };
    });
    const unsubscribe = subscribeMediaChange(preference, resetActive);
    window.addEventListener("blur", resetActive);
    window.addEventListener("resize", resetActive, { passive: true });
    window.addEventListener("scroll", resetActive, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener("blur", resetActive);
      window.removeEventListener("resize", resetActive);
      window.removeEventListener("scroll", resetActive);
      removers.forEach(remove => remove());
    };
  }, []);
  return null;
}
