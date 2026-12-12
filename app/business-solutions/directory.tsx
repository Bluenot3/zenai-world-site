"use client";

import { useEffect, useRef, useState } from "react";
import { ServiceShowcase } from "./service-showcase";
import { categories, filterServices, findService, type Category, type Service } from "../../lib/business-services";

function Emblem({ service }: { service: Service }) {
  return <img className="zen-biz-emblem" src={"/media/business/" + service.slug + ".webp"} width={56} height={56} alt="" />;
}

function CloseMark() {
  return <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
  </svg>;
}

export default function Directory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("All solutions");
  const [selected, setSelected] = useState<Service>();
  const modal = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const results = filterServices(category, query);

  // Support deep links, opening in a new tab, and Back/Forward on a filtered list.
  useEffect(() => {
    function syncService() {
      setSelected(findService(window.location.hash.slice(1)));
    }
    syncService();
    window.addEventListener("hashchange", syncService);
    window.addEventListener("popstate", syncService);
    window.addEventListener("pageshow", syncService);
    return () => {
      window.removeEventListener("hashchange", syncService);
      window.removeEventListener("popstate", syncService);
      window.removeEventListener("pageshow", syncService);
    };
  }, []);

  useEffect(() => {
    const dialog = modal.current;
    if (!selected || !dialog) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = overflow;
    };
  }, [selected]);

  function dismiss() {
    if (history.state?.zenService && history.state.zenService === selected?.slug) {
      history.back();
      return;
    }
    history.replaceState(history.state, "", location.pathname + location.search);
    setSelected(undefined);
  }

  return (
    <section className="zen-biz-directory" aria-label="Business services">
      <div className="zen-biz-wrap">
        <div className="zen-biz-toolbar">
          <div className="zen-biz-categories" role="group" aria-label="Filter solutions">
            {categories.map((name, index) =>
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
                {index === 0 && <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <rect x="1" y="1" width="5.5" height="5.5" rx="1"/><rect x="9.5" y="1" width="5.5" height="5.5" rx="1"/>
                  <rect x="1" y="9.5" width="5.5" height="5.5" rx="1"/><rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1"/>
                </svg>}
                {name}
              </button>
            )}
          </div>
          <div className="zen-biz-picker">
            <select aria-label="Filter solutions" value={category} onChange={e => setCategory(e.target.value as Category)}>
              {categories.map(name => <option value={name} key={name}>{name}</option>)}
            </select>
            <span aria-hidden="true">{["All solutions", "Automation", "Arsenal", "Advisory", "Training"][categories.indexOf(category)]}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="m3.5 6 4.5 4.5L12.5 6" />
            </svg>
          </div>
          <div className="zen-biz-search" role="search">
            <svg width="19" height="19" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="9.5" cy="9.5" r="6.8"/><path d="m14.8 14.8 4.8 4.8" strokeLinecap="round"/>
            </svg>
            <input type="search" ref={search} aria-label="Search solutions" placeholder="Search solutions" onChange={e => setQuery(e.target.value)} value={query} />
            {query && <button aria-label="Clear search" type="button" onClick={() => { setQuery(""); search.current?.focus(); }}><CloseMark /></button>}
          </div>
        </div>
        <p role="status" className="sr-only">{results.length} {results.length === 1 ? "solution" : "solutions"}</p>
        <ul className="zen-biz-list">
          {results.map(service => (
            <li id={service.slug} key={service.slug}>
              <a className="zen-biz-item" href={"#" + service.slug} aria-haspopup="dialog"
                onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  const bounds = event.currentTarget.getBoundingClientRect();
                  modal.current?.style.setProperty("--origin", [
                    100 * (bounds.left + bounds.width / 2) / window.innerWidth + "%",
                    100 * (bounds.top + bounds.height / 2) / window.innerHeight + "%",
                  ].join(" "));
                  history.pushState({ ...history.state, zenService: service.slug }, "", "#" + service.slug);
                  setSelected(service);
                }}
                data-zen-destination-key="BUSINESS_TRANSFORM" data-zen-cta={"service-" + service.slug}>
                <Emblem service={service} />
                <div><h2>{service.name}</h2><p>{service.summary}</p></div>
              </a>
            </li>
          ))}
        </ul>
        {!results.length && (
          <div className="zen-biz-empty">
            <h2>No matching solutions</h2>
            <button type="button" onClick={() => { setQuery(""); setCategory("All solutions"); search.current?.focus(); }}>Show all solutions</button>
          </div>
        )}
        <noscript>For details on any service, <a href="/contact?topic=business">contact ZEN</a>.</noscript>
      </div>

      <dialog className="zen-biz-dialog" aria-labelledby="service-heading" ref={modal}
        onCancel={event => { event.preventDefault(); dismiss(); }}
        onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
        {selected && <>
          <button className="zen-biz-close" aria-label="Close service details" type="button" onClick={dismiss}><CloseMark /></button>
          <ServiceShowcase key={selected.slug} service={selected} />
        </>}
      </dialog>
    </section>
  );
}
