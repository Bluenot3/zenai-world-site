import "server-only";
import { markPublicContentUnavailable } from "../lib/public-content-health";

import {
  normalizeManagedZenNavigation,
  normalizeManagedZenPage,
  type ManagedZenNavigationItem,
  type ManagedZenPage,
} from "./managed-pages";

type RuntimeEnvironment = {
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
};

const ZEN_SITE_KEY = "zen_world";
const PUBLIC_RPC_CACHE_TTL_MS = 5_000;
const PUBLIC_RPC_CACHE_LIMIT = 64;
const PUBLIC_RPC_DEADLINE_MS = 1_500;

type PublicRpcCacheEntry = {
  expiresAt: number;
  result: Promise<{ available: boolean; rows: unknown[] }>;
};

const publicRpcCache = new Map<string, PublicRpcCacheEntry>();

const runtimeConfig = () => {
  const runtime =
    (
      globalThis as typeof globalThis & {
        __ZEN_RUNTIME_ENV__?: RuntimeEnvironment;
      }
    ).__ZEN_RUNTIME_ENV__ ?? {};

  return {
    url: String(runtime.SUPABASE_URL ?? "").replace(/\/+$/, ""),
    publishableKey: String(runtime.SUPABASE_PUBLISHABLE_KEY ?? ""),
  };
};

const responseRows = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  return value && typeof value === "object" ? [value] : [];
};

export async function readPublicRpc(
  functionName: string,
  payload: Record<string, unknown>,
) {
  const { url, publishableKey } = runtimeConfig();
  if (!url || !publishableKey) return [];

  const now = Date.now();
  const cacheKey = `${url}|${publishableKey}|${functionName}|${JSON.stringify(payload)}`;
  const cached = publicRpcCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    const result = await cached.result;
    if (!result.available) markPublicContentUnavailable();
    return result.rows;
  }
  if (cached) publicRpcCache.delete(cacheKey);

  for (const [key, entry] of publicRpcCache) {
    if (entry.expiresAt <= now) publicRpcCache.delete(key);
  }
  if (publicRpcCache.size >= PUBLIC_RPC_CACHE_LIMIT) {
    const oldestKey = publicRpcCache.keys().next().value;
    if (oldestKey) publicRpcCache.delete(oldestKey);
  }

  const controller = new AbortController();
  let deadline: ReturnType<typeof setTimeout> | undefined;
  // Bound both fetch and JSON consumption. Aborting a fetch alone cannot
  // guarantee a bound when an upstream or adapter ignores its signal.
  const timeout = new Promise<never>((_, reject) => {
    deadline = setTimeout(() => {
      controller.abort();
      reject(new Error("Public content deadline exceeded"));
    }, PUBLIC_RPC_DEADLINE_MS);
  });
  const requestRows = (async () => {
    try {
      const response = await fetch(`${url}/rest/v1/rpc/${functionName}`, {
        method: "POST",
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${publishableKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        console.error(
          `ZEN managed-page request ${functionName} failed with status ${response.status}.`,
        );
        return { available: false, rows: [] };
      }

      return { available: true, rows: responseRows(await response.json()) };
    } catch (error) {
      console.error(`ZEN managed-page request ${functionName} failed.`, error);
      return { available: false, rows: [] };
    }
  })();
  const result = Promise.race([requestRows, timeout]).catch(() => {
    console.error(`ZEN managed-page request ${functionName} exceeded its deadline.`);
    return { available: false, rows: [] };
  }).finally(() => {
    clearTimeout(deadline);
    // Start the reuse interval after completion. Metadata, layout, and page
    // must not repeat a slow request merely because its original TTL expired.
    const entry = publicRpcCache.get(cacheKey);
    if (entry?.result === result) entry.expiresAt = Date.now() + PUBLIC_RPC_CACHE_TTL_MS;
  });

  publicRpcCache.set(cacheKey, {
    expiresAt: Infinity,
    result,
  });
  const completed = await result;
  if (!completed.available) markPublicContentUnavailable();
  return completed.rows;
}

// Vinext resolves metadata, the page, and the root layout in separate phases.
// Start their shared public reads together so a cold visit pays one network
// wait instead of three. Consumers reuse the exact same bounded promises.
export function prefetchZenHomepagePublicReads() {
  return Promise.all([
    readPublicRpc("get_visible_zen_site_publication", {}),
    readPublicRpc("get_visible_zen_campaign", {}),
    readPublicRpc("get_visible_admin_site_home", { requested_site_key: ZEN_SITE_KEY }),
    readPublicRpc("list_visible_admin_site_pages_for_nav", { requested_site_key: ZEN_SITE_KEY }),
    readPublicRpc("list_visible_site_announcements", { requested_site_key: ZEN_SITE_KEY }),
  ]);
}

export async function listManagedZenNavigation(): Promise<
  ManagedZenNavigationItem[]
> {
  const rows = await readPublicRpc(
    "list_visible_admin_site_pages_for_nav",
    { requested_site_key: ZEN_SITE_KEY },
  );

  return rows
    .map(normalizeManagedZenNavigation)
    .filter((item): item is ManagedZenNavigationItem => Boolean(item))
    .sort(
      (left, right) =>
        left.sortOrder - right.sortOrder || left.title.localeCompare(right.title),
    );
}

export async function getManagedZenPage(
  requestedSlug: string,
): Promise<ManagedZenPage | null> {
  const slug = requestedSlug.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  const rows = await readPublicRpc(
    "get_visible_admin_site_page",
    {
      requested_site_key: ZEN_SITE_KEY,
      requested_slug: slug,
    },
  );

  return normalizeManagedZenPage(rows[0]);
}

export async function getManagedZenHome(): Promise<ManagedZenPage | null> {
  const rows = await readPublicRpc(
    "get_visible_admin_site_home",
    { requested_site_key: ZEN_SITE_KEY },
  );

  return normalizeManagedZenPage(rows[0]);
}
