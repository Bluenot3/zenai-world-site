import { renderWithPublicContentHealth } from "../lib/public-content-health";

declare const __ZEN_CACHE_VERSION__: string;

const FRESH_MS = 5_000;
const MAX_AGE_MS = 30_000;
const refreshes = new Map<string, Promise<void>>();
const STORED_AT = "X-Zen-Home-Stored-At";
const memoryCopies = new Map<string, { bytes: ArrayBuffer; headers: Headers; expiresAt: number }>();
const MEMORY_COPY_LIMIT = 4;
const MAX_HTML_BYTES = 1_000_000;

function canCacheHomepage(request: Request) {
  const url = new URL(request.url);
  if (request.method !== "GET" || url.pathname !== "/" || url.search ||
      !request.headers.get("accept")?.includes("text/html") ||
      request.headers.has("authorization") || request.headers.has("range") ||
      request.headers.has("rsc") || request.headers.has("next-router-state-tree") ||
      request.headers.has("next-router-prefetch") || request.headers.has("next-action")) return false;

  // Cloudflare and analytics cookies don't personalize the public homepage.
  // Any application/session cookie uses the original uncached request path.
  const cookies = (request.headers.get("cookie") ?? "").split(";").filter(value => value.trim());
  return cookies.every(value => /^(?:__cf_bm|cf_clearance|_cfuvid|_ga(?:_[A-Za-z0-9]+)?|_gid|_gat(?:_[A-Za-z0-9]+)?|_clck|_clsk)=/.test(value.trim()));
}

function visitorResponse(response: Response, status: "HIT" | "REFRESHING" | "MISS", tier?: "edge" | "memory") {
  const headers = new Headers(response.headers);
  headers.delete(STORED_AT);
  headers.delete("age");
  // Browsers always revisit the Worker; only the internal edge copy is cached.
  headers.set("Cache-Control", "no-store, must-revalidate");
  headers.set("X-Zen-Home-Cache", status);
  if (tier) headers.set("X-Zen-Home-Cache-Tier", tier);
  headers.append("Server-Timing", `zen_home_cache;desc="${status}"`);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function storeHomepage(cache: Cache, key: Request, response: Response) {
  if (response.status !== 200 || !response.headers.get("content-type")?.includes("text/html") ||
      response.headers.has("set-cookie") || response.headers.get("vary") === "*") return;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", `public, max-age=${MAX_AGE_MS / 1_000}`);
  headers.set(STORED_AT, String(Date.now()));
  // Only canonical anonymous HTML enters this key; RSC variants never do.
  headers.delete("vary");
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > MAX_HTML_BYTES) return;
  for (const [url, copy] of memoryCopies) {
    if (copy.expiresAt <= Date.now()) memoryCopies.delete(url);
  }
  memoryCopies.delete(key.url);
  if (memoryCopies.size >= MEMORY_COPY_LIMIT) {
    const oldest = memoryCopies.keys().next().value;
    if (oldest) memoryCopies.delete(oldest);
  }
  // Cache API writes can be ignored by the hosting layer. A small, bounded
  // byte copy still accelerates this isolate without retaining request-owned
  // streams or extending the public content's hard expiry.
  memoryCopies.set(key.url, { bytes, headers, expiresAt: Date.now() + MAX_AGE_MS });
  try { await cache.put(key, new Response(bytes, { status: 200, headers })); }
  catch { console.warn("ZEN homepage edge cache write unavailable; using the bounded memory copy."); }
}

/** A complete public homepage stays fast while its next copy refreshes. */
export async function publicHomepageResponse(
  request: Request,
  ctx: ExecutionContext,
  render: (request: Request) => Promise<Response>,
) {
  if (!canCacheHomepage(request)) return render(request);
  const cache = typeof caches !== "undefined" ? (caches as CacheStorage & { default?: Cache }).default : undefined;
  if (!cache) return render(request);

  const keyUrl = new URL(request.url);
  keyUrl.searchParams.set("__zen_home_build", typeof __ZEN_CACHE_VERSION__ === "string" ? __ZEN_CACHE_VERSION__ : "development");
  const key = new Request(keyUrl);
  // Cache content cannot depend on visitor cookies, forwarded host headers,
  // languages, or framework navigation headers.
  const anonymousRequest = () => new Request(request.url, { headers: {
    accept: "text/html",
    "x-forwarded-host": new URL(request.url).host,
    "x-forwarded-proto": new URL(request.url).protocol.slice(0, -1),
  } });
  const forceRefresh = /(?:no-cache|no-store|max-age=0)/i.test(request.headers.get("cache-control") ?? "") || request.headers.get("pragma") === "no-cache";
  let cached: Response | undefined;
  let cacheTier: "edge" | "memory" = "edge";
  if (!forceRefresh) {
    try { cached = await cache.match(key); } catch { /* Cache is an optional accelerator. */ }
    if (!cached) {
      const copy = memoryCopies.get(key.url);
      if (copy && copy.expiresAt > Date.now()) {
        cached = new Response(copy.bytes, { headers: copy.headers });
        cacheTier = "memory";
      } else if (copy) memoryCopies.delete(key.url);
    }
  }
  if (cached) {
    const storedAt = Number(cached.headers.get(STORED_AT));
    const age = Date.now() - storedAt;
    if (Number.isFinite(storedAt) && storedAt > 0 && age >= 0 && age < MAX_AGE_MS) {
      if (age >= FRESH_MS && !refreshes.has(key.url)) {
        const refresh = (async () => {
          const { response, health } = await renderWithPublicContentHealth(() => render(anonymousRequest()));
          if (health.healthy) await storeHomepage(cache, key, response);
          else await response.body?.cancel();
        })().catch(() => { /* Keep the last complete page until its short hard expiry. */ })
          .finally(() => { refreshes.delete(key.url); });
        refreshes.set(key.url, refresh);
        ctx.waitUntil(refresh);
      }
      return visitorResponse(cached, age < FRESH_MS ? "HIT" : "REFRESHING", cacheTier);
    }
  }

  const { response, health } = await renderWithPublicContentHealth(() => render(anonymousRequest()));
  if (health.healthy) ctx.waitUntil(storeHomepage(cache, key, response.clone()).catch(() => {}));
  return visitorResponse(response, "MISS");
}
