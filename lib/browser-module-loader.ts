/** Share one download, bound stalls, and permit a clean retry after failure. */
export function createBrowserModuleLoader<T>(
  src: string,
  readApi: () => T | undefined,
  timeoutMs = 30_000,
) {
  let pending: Promise<T> | null = null;
  return function load(): Promise<T> {
    const ready = readApi();
    if (ready) return Promise.resolve(ready);
    if (pending) return pending;
    const attempt = new Promise<T>((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = src;
      let settled = false;
      let timer: ReturnType<typeof setTimeout>;
      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.onload = null;
        script.onerror = null;
        const api = error ? undefined : readApi();
        if (api) resolve(api);
        else { script.remove(); reject(error ?? new Error("Animation module unavailable")); }
      };
      script.onload = () => finish();
      script.onerror = () => finish(new Error("Animation module could not load"));
      timer = setTimeout(() => finish(new Error("Animation module loading timed out")), timeoutMs);
      try { document.head.appendChild(script); }
      catch (error) { finish(error instanceof Error ? error : new Error("Animation module could not load")); }
    });
    pending = attempt;
    void attempt.catch(() => { if (pending === attempt) pending = null; });
    return attempt;
  };
}
