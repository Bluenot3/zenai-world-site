/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";
import { buildZenDestinationUrl } from "../lib/program-access-links";
import { handleComputeIntake, type ComputeBindings } from "./compute-intake";
import { publicHomepageResponse } from "./public-home-cache";
import { prefetchZenHomepagePublicReads } from "../app/managed-pages.server";

interface WorkerBindings extends ComputeBindings {
  ASSETS: Fetcher;
  DB?: D1Database;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  IMAGES: ImagesBinding;
}

type ImageOutputFormat =
  | "image/jpeg"
  | "image/png"
  | "image/gif"
  | "image/webp"
  | "image/avif"
  | "rgb"
  | "rgba";

const normalizeImageOutputFormat = (format: string): ImageOutputFormat => {
  switch (format) {
    case "image/jpeg":
    case "image/png":
    case "image/gif":
    case "image/webp":
    case "image/avif":
    case "rgb":
    case "rgba":
      return format;
    default:
      return "image/webp";
  }
};

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self' mailto:",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms https://*.clarity.ms",
  "connect-src 'self' https://*.supabase.co https://arsenal.world https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com https://www.clarity.ms https://*.clarity.ms https://c.bing.com",
  "frame-src 'self' https:",
  "media-src 'self' data: blob: https:",
  "upgrade-insecure-requests",
].join("; ");

const withSecurityHeaders = (response: Response, requestUrl: URL) => {
  const headers = new Headers(response.headers);
  // Local HTTP previews must load their Vite modules over the same protocol.
  // Production HTTPS responses retain the upgrade directive.
  const contentSecurityPolicy = requestUrl.protocol === "https:"
    ? CONTENT_SECURITY_POLICY
    : CONTENT_SECURITY_POLICY.replace("; upgrade-insecure-requests", "");
  // Sites embeds the public homepage in ChatGPT. Keep every other route's
  // existing framing boundary, including protected Program handoffs.
  const isHomepagePreview = requestUrl.pathname === "/" &&
    response.headers.get("content-type")?.includes("text/html");
  const isPioneerExplorer = requestUrl.pathname === "/pioneer-outcomes/explorer.html";
  // The access atlas and its optional explorer share same-origin engines and Google font styles.
  const isPioneerGrowthData = requestUrl.pathname === "/pioneer-outcomes/data" ||
    requestUrl.pathname === "/pioneer-outcomes/data.html" ||
    requestUrl.pathname === "/pioneer-outcomes/growth-explorer";
  const growthDataPolicy = contentSecurityPolicy
    .replace("frame-ancestors 'none'", "frame-ancestors 'self'")
    .replace("font-src 'self' data:", "font-src 'self' data: https://fonts.gstatic.com")
    .replace("style-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com");
  headers.set("Content-Security-Policy", isHomepagePreview
    ? contentSecurityPolicy.replace("frame-ancestors 'none'", "frame-ancestors 'self' https://chatgpt.com")
    : isPioneerExplorer
      ? contentSecurityPolicy.replace("frame-ancestors 'none'", "frame-ancestors 'self'").replace("connect-src 'self'", "connect-src 'self' https://huggingface.co")
      : isPioneerGrowthData ? growthDataPolicy : contentSecurityPolicy);
  headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(self), geolocation=(), payment=(self)",
  );
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Content-Type-Options", "nosniff");
  if (isHomepagePreview) {
    headers.delete("X-Frame-Options");
  } else if (isPioneerExplorer || isPioneerGrowthData) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
  } else {
    headers.set("X-Frame-Options", "DENY");
  }
  if (requestUrl.pathname === "/release.json") {
    headers.set("Access-Control-Allow-Origin", "https://arsenal.world");
    headers.set("Cache-Control", "no-store");
    headers.append("Vary", "Origin");
  }
  if (requestUrl.protocol === "https:") {
    headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload",
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

const ZEN_FUNNEL_EVENTS = new Set([
  "page_view",
  "cta_click",
  "destination_handoff",
  "lead_submitted",
]);

const boundedText = (value: unknown, maximum: number) =>
  typeof value === "string" && value.length <= maximum ? value : null;

async function recordZenFunnelEvent(
  request: Request,
  env: WorkerBindings,
  requestUrl: URL,
) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== requestUrl.origin) return new Response("Forbidden", { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 4_096) {
    return new Response("Payload too large", { status: 413 });
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    return new Response("Telemetry unavailable", { status: 503 });
  }

  let input: Record<string, unknown>;
  try {
    input = await request.json<Record<string, unknown>>();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const eventType = boundedText(input.event_type, 40);
  const sessionId = boundedText(input.session_id, 36);
  const sourcePage = boundedText(input.source_page, 300);
  if (!eventType || !ZEN_FUNNEL_EVENTS.has(eventType) ||
      !sessionId || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(sessionId) ||
      !sourcePage || !sourcePage.startsWith("/")) {
    return new Response("Invalid event", { status: 400 });
  }

  const upstream = await fetch(
    `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/record_zen_funnel_event`,
    {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requested_event_type: eventType,
        requested_session_id: sessionId,
        requested_source_page: sourcePage,
        requested_cta_id: boundedText(input.cta_id, 120),
        requested_campaign_slug: boundedText(input.campaign_slug, 120),
        requested_destination_key: boundedText(input.destination_key, 80),
        requested_destination_path: boundedText(input.destination_path, 500),
        requested_utm_source: boundedText(input.utm_source, 120),
        requested_utm_medium: boundedText(input.utm_medium, 120),
        requested_utm_campaign: boundedText(input.utm_campaign, 120),
        requested_utm_content: boundedText(input.utm_content, 120),
        requested_referrer_host: boundedText(input.referrer_host, 255),
      }),
    },
  );
  return new Response(null, {
    status: upstream.ok ? 202 : upstream.status >= 500 ? 503 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(
    request: Request,
    env: WorkerBindings,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === "zenai.world") {
      const canonical = new URL(url);
      canonical.hostname = "www.zenai.world";
      return withSecurityHeaders(Response.redirect(canonical, 308), url);
    }

    (
      globalThis as typeof globalThis & {
        __ZEN_RUNTIME_ENV__?: {
          SUPABASE_URL?: string;
          SUPABASE_PUBLISHABLE_KEY?: string;
        };
      }
    ).__ZEN_RUNTIME_ENV__ = {
      SUPABASE_URL: env.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: env.SUPABASE_PUBLISHABLE_KEY,
    };

    const computeResponse = await handleComputeIntake(request, env, ctx);
    if (computeResponse) return withSecurityHeaders(computeResponse, url);

    // Keep the source PDF viewable and its display images readable even when
    // the asset store supplies the generic application/octet-stream MIME type.
    const recognitionImage = /^\/recognition\/presidential-ai-challenge-2026-(640|960|1440|2400)\.webp$/.test(url.pathname);
    const recognitionPdf = url.pathname === "/recognition/alexander-leschik-presidential-ai-challenge-2026.pdf";
    if (recognitionImage || recognitionPdf) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return withSecurityHeaders(new Response("Method not allowed", {
          status: 405, headers: { Allow: "GET, HEAD" },
        }), url);
      }
      const asset = await env.ASSETS.fetch(request);
      const headers = new Headers(asset.headers);
      if (asset.ok) {
        headers.set("Content-Type", recognitionPdf ? "application/pdf" : "image/webp");
        headers.set("Cache-Control", "public, max-age=86400");
        if (recognitionPdf) headers.set("Content-Disposition", 'inline; filename="alexander-leschik-presidential-ai-challenge-2026.pdf"');
      }
      return withSecurityHeaders(new Response(request.method === "HEAD" ? null : asset.body, {
        status: asset.status, statusText: asset.statusText, headers,
      }), url);
    }

    if (url.pathname === "/api/zen-funnel") {
      return withSecurityHeaders(await recordZenFunnelEvent(request, env, url), url);
    }

    if (url.pathname === "/pioneer-outcomes/data/") {
      const canonical = new URL(url);
      canonical.pathname = "/pioneer-outcomes/data";
      return withSecurityHeaders(Response.redirect(canonical, 308), url);
    }
    const growthDocument = url.pathname === "/pioneer-outcomes/growth-explorer"
      ? "growth-explorer.txt"
      : url.pathname === "/pioneer-outcomes/data" || url.pathname === "/pioneer-outcomes/data.html"
        ? "growth-data.txt" : null;
    if (growthDocument) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return withSecurityHeaders(new Response("Method not allowed", {
          status: 405, headers: { Allow: "GET, HEAD" },
        }), url);
      }
      // A plain-text asset avoids the host's automatic .html URL redirects.
      // Only this public route turns the stored document into an HTML response.
      const assetUrl = new URL(`/pioneer-outcomes/${growthDocument}`, url);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method }));
      const headers = new Headers(asset.headers);
      if (asset.ok) {
        headers.set("Content-Type", "text/html; charset=utf-8");
        // Revalidate the document after releases; its datasets use immutable URLs.
        headers.set("Cache-Control", "public, max-age=0, must-revalidate");
        if (growthDocument === "growth-explorer.txt") headers.set("X-Robots-Tag", "noindex");
      }
      return withSecurityHeaders(new Response(asset.body, {
        status: asset.status, statusText: asset.statusText, headers,
      }), url);
    }

    if (/^\/pioneer-outcomes\/growth-(?:maps-[a-f0-9]{16}\.json|points-[a-f0-9]{16}\.bin)$/.test(url.pathname)) {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return withSecurityHeaders(new Response("Method not allowed", {
          status: 405, headers: { Allow: "GET, HEAD" },
        }), url);
      }
      const asset = await env.ASSETS.fetch(request);
      const headers = new Headers(asset.headers);
      if (asset.ok) {
        headers.set("Content-Type", url.pathname.endsWith(".json")
          ? "application/json; charset=utf-8" : "application/octet-stream");
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
      }
      return withSecurityHeaders(new Response(asset.body, {
        status: asset.status, statusText: asset.statusText, headers,
      }), url);
    }

    // The host's static asset layer can label WebP as application/octet-stream.
    // Route brand artwork through the Worker so its image MIME type is explicit.
    const brandImage = /^\/brand-artwork\/(zen-mark|zen-treasury-seal-v2|zen-flow-(?:gyroscope|strata|prism|iris|ribbon|constellation)-v2)-(\d+)\.(webp|avif)$/.exec(url.pathname);
    if (brandImage) {
      const sculptureArtwork = brandImage[1].startsWith("zen-flow-");
      const allowedWidths = sculptureArtwork ? [128, 256, 384, 512, 768] : brandImage[1] === "zen-mark"
        ? [128, 256, 512, 768, 1024]
        : [480, 768, 1024, 1254];
      if (!allowedWidths.includes(Number(brandImage[2]))) {
        return withSecurityHeaders(new Response("Not found", { status: 404 }), url);
      }
      const assetUrl = new URL(`/media/${brandImage[1]}-${brandImage[2]}.${brandImage[3]}`, url);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method }));
      const headers = new Headers(asset.headers);
      if (asset.ok) {
        headers.set("Content-Type", brandImage[3] === "avif" ? "image/avif" : "image/webp");
        headers.set("Cache-Control", sculptureArtwork ? "public, max-age=31536000, immutable" : "public, max-age=86400");
      }
      return withSecurityHeaders(new Response(asset.body, {
        status: asset.status,
        statusText: asset.statusText,
        headers,
      }), url);
    }

    const FORMER_WIX_EXACT_REDIRECTS: Record<string, string> = {
      "/favicon.ico": "/favicon.svg",
      "/legacydossier": "/legacy-dossier",
      "/whyzen": "/#team",
      "/geo2": "/work?category=accomplishments",
      "/ai-literacy-foundation-zen-ai-co-official-source":
        "/work?category=initiatives",
      "/arsenal": "https://arsenal.world",
      "/solutions": "/business-solutions",
      "/business": "/business-solutions",
      "/businesses": "/business-solutions",
      "/for-business": "/business-solutions",
      "/smart-business-solutions": "/business-solutions",
      "/business-services": "/business-solutions",
      "/groups": "https://arsenal.world/community",
      "/pricing": buildZenDestinationUrl("PRICING", {
        medium: "migration",
        campaign: "wix_migration",
      }),
      "/category/all-products": buildZenDestinationUrl("MARKETPLACE", {
        medium: "migration",
        campaign: "wix_migration",
      }),
      "/challenge-page/bb4918ca-0eea-4952-beea-53547a7bde92":
        "/programs#pioneer",
      "/challenge-page/58da3d0d-6fa1-4f41-8fc6-64dee1d9dc5e":
        "/programs#pioneer",
      "/programs/pioneer": "/programs#pioneer",
      "/programs/vanguard": "/programs#vanguard",
    };
    const wixCompatibilityPath = url.pathname.toLowerCase().replace(/\/$/, "") || "/";
    const compatibilityDestination = FORMER_WIX_EXACT_REDIRECTS[wixCompatibilityPath];
    const isFormerWixGroupPost =
      /^\/group\/[^/]+\/discussion\/[^/]+$/.test(wixCompatibilityPath);
    const isFormerWixGroupLanding =
      /^\/group\/[^/]+\/(?:discussion|about)$/.test(wixCompatibilityPath);

    if (isFormerWixGroupPost) {
      return withSecurityHeaders(
        new Response(
          `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Retired community post | ZEN AI Co.</title></head><body style="margin:0;background:#f2f8f5;color:#103b3f;font-family:system-ui,sans-serif"><main style="max-width:720px;margin:12vh auto;padding:24px"><p>ZEN AI Co. / Archived link</p><h1>This community post has been retired.</h1><p>This former Wix community post is no longer available. Continue to the current community or explore ZEN’s public record.</p><nav aria-label="Continue exploring" style="display:flex;flex-wrap:wrap;gap:24px"><a href="https://arsenal.world/community">Arsenal community</a><a href="/legacy-dossier">Founding record</a><a href="/">ZEN home</a><a href="/contact?topic=support">Get help</a></nav></main></body></html>`,
          {
            status: 410,
            headers: {
              "Cache-Control": "public, max-age=3600",
              "Content-Type": "text/html; charset=utf-8",
            },
          },
        ),
        url,
      );
    }

    if (isFormerWixGroupLanding) {
      return withSecurityHeaders(
        Response.redirect(new URL("https://arsenal.world/community"), 308),
        url,
      );
    }

    if (compatibilityDestination) {
      return withSecurityHeaders(
        Response.redirect(new URL(
          compatibilityDestination === "/business-solutions" ? compatibilityDestination + url.search : compatibilityDestination,
          url.origin,
        ), 308),
        url,
      );
    }


    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      const response = await handleImageOptimization(
        request,
        {
          fetchAsset: (assetPath) =>
            env.ASSETS.fetch(new Request(new URL(assetPath, request.url))),
          transformImage: async (body, { width, format, quality }) => {
            const result = await env.IMAGES.input(body)
              .transform(width > 0 ? { width } : {})
              .output({ format: normalizeImageOutputFormat(format), quality });
            return result.response();
          },
        },
        allowedWidths,
      );
      return withSecurityHeaders(response, url);
    }

    return withSecurityHeaders(await publicHomepageResponse(
      request, ctx, (renderRequest) => {
        if (url.pathname === "/") ctx.waitUntil(prefetchZenHomepagePublicReads().catch(() => {}));
        return handler.fetch(renderRequest, env, ctx);
      },
    ), url);
  },
} satisfies ExportedHandler<WorkerBindings>;

export default worker;
