"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { managedZenHref, managedZenNavigationFor, type ManagedZenNavigationItem } from "./managed-pages";

type NavigationLedger = readonly { heading: string; copy: string; links: readonly (readonly [string, string])[] }[];
const MapContext = createContext({ open: false, show: () => {} });

export function HomeNavigation({ children, ledger, managedNavigation }: { children: ReactNode; ledger: NavigationLedger; managedNavigation: ManagedZenNavigationItem[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return <MapContext.Provider value={{ open, show: () => setOpen(true) }}><div style={{ display: "contents" }} inert={open}>{children}</div><DestinationDrawer open={open} close={close} ledger={ledger} managedNavigation={managedNavigation} /></MapContext.Provider>;
}

export function MapButton({ children, className }: { children: ReactNode; className?: string }) {
  const { open, show } = useContext(MapContext);
  return <button className={className} type="button" onClick={show} aria-expanded={open} aria-controls="zen-destination-drawer" aria-haspopup="dialog">{children}</button>;
}

function externalLinkProps(href: string) {
  return href.startsWith("https://") ? ({target:"_blank", rel:"noopener noreferrer"} as const) : {};
}

function DestinationDrawer({
  open,
  close,
  managedNavigation,
  ledger,
}: {
  open: boolean;
  close: () => void;
  managedNavigation: ManagedZenNavigationItem[];
  ledger: NavigationLedger;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const managedMapItems = managedZenNavigationFor(
    managedNavigation,
    "header",
  );

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [close, open]);

  return (
    <div
      id="zen-destination-drawer"
      className={`destination-drawer ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      onClick={(event) => { if (event.target instanceof Element && event.target.closest("a[href]")) close(); }}
    >
      <button
        className="drawer-backdrop"
        type="button"
        onClick={close}
        aria-label="Close destination map"
      />
      <aside
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="zen-destination-title"
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">ZEN command map</span>
            <h2 id="zen-destination-title">Where do you want to go?</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="close-button"
            type="button"
            onClick={close}
          >
            Close
          </button>
        </div>
        <div className="drawer-ledger">
          {ledger.map((group) => (
            <section key={group.heading} className="drawer-group">
              <div>
                <span>{group.heading}</span>
                <p>{group.copy}</p>
              </div>
              <div className="drawer-links">
                {group.links.map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    {...externalLinkProps(href)}
                  >
                    {label}
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </section>
          ))}
          {managedMapItems.length ? (
            <section className="drawer-group">
              <div>
                <span>ZEN pages</span>
                <p>Explore pages published from the ZEN admin control plane.</p>
              </div>
              <div className="drawer-links">
                {managedMapItems.map((item) => (
                  <a href={managedZenHref(item.slug)} key={item.id}>
                    {item.navLabel}
                    <span aria-hidden="true">→</span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>
        <div className="drawer-serial">
          ZEN · SERIES MMXXVI · BUILD WHAT MATTERS · PROVE WHAT YOU BUILT
        </div>
      </aside>
    </div>
  );
}

