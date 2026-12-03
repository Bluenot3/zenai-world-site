/** Subscribe without assuming the newer Safari/MediaQueryList event API. */
export function subscribeMediaChange(query: MediaQueryList, listener: () => void) {
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }
  query.addListener(listener);
  return () => query.removeListener(listener);
}

/** Keep content available when viewport observation is unsupported. */
export function observeVisibility(
  element: Element,
  onChange: (visible: boolean) => void,
  options: IntersectionObserverInit = {},
  once = false,
) {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }
  let previous: boolean | undefined;
  let stopped = false;
  const observer = new IntersectionObserver(entries => {
    if (stopped || !entries.length) return;
    const visible = entries[0].isIntersecting;
    if (visible !== previous) { previous = visible; onChange(visible); }
    if (once && visible) { stopped = true; observer.disconnect(); }
  }, options);
  observer.observe(element);
  return () => { stopped = true; observer.disconnect(); };
}
