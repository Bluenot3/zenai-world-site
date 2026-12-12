import vinext from "vinext";
import { defineConfig, loadEnv } from "vite";
import hostingConfig from "./.openai/hosting.json";
import { sites } from "./build/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

const localBindingConfig = {
  main: "./worker/index.ts",
  assets: { binding: "ASSETS" },
  compatibility_flags: ["nodejs_compat"],
  vars: {
    ...(process.env.SUPABASE_URL
      ? { SUPABASE_URL: process.env.SUPABASE_URL }
      : {}),
    ...(process.env.SUPABASE_PUBLISHABLE_KEY
      ? { SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY }
      : {}),
  },
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async ({ mode }) => {
  const localEnv = loadEnv(mode, process.cwd(), "");
  const computeNames = ["COMPUTE_INTAKE_ENABLED", "COMPUTE_OWNER_USER_IDS", "COMPUTE_NOTIFICATIONS_ENABLED", "RESEND_API_KEY", "COMPUTE_NOTIFICATION_FROM", "COMPUTE_NOTIFY_TO"];
  // Hosted Compute configuration is supplied only by Sites runtime bindings.
  // Local owner identities and mail credentials must never enter an archive.
  for (const key of mode === "development" ? computeNames : []) {
    const value = process.env[key] || localEnv[key];
    if (value) (localBindingConfig.vars as Record<string,string>)[key] = value;
  }
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    // New releases cannot serve HTML pointing at a previous build's asset URLs.
    define: { __ZEN_CACHE_VERSION__: JSON.stringify(new Date().toISOString()) },
    // Keep server component styles in their own chunks. Otherwise a static
    // route registry folds every page's CSS into the root layout stylesheet.
    environments: {
      rsc: {
        build: {
          cssCodeSplit: true,
          rolldownOptions: {
            output: {
              strictExecutionOrder: true,
              codeSplitting: {
                groups: [{
                  name: "zen-server-runtime",
                  test: /\/node_modules\/(?:react|react-dom|react-server-dom-webpack|scheduler)\//,
                  priority: 100,
                }, {
                  name: (id: string) => {
                    const decoded = decodeURIComponent(id);
                    const source = decoded.split("/app/")[1]?.split("?")[0];
                    if (!source) return;
                    const part = source.split("/")[0].split(".")[0];
                    // Editorial service guides have their own presentation system;
                    // the intake page must not download their graphics and styles.
                    if (part === "compute-intelligence" && source.split("/")[1] === "[guide]") return "zen-compute-guides";
                    if (["arsenal-product-stage", "gateway-expansion", "heritage-archive", "national-first-monument", "instrument-rings"].includes(part)) {
                      return "zen-home-components";
                    }
                    return `zen-${part.replace(/[^a-z0-9-]/gi, "")}`;
                  },
                  test: (id: string) => decodeURIComponent(id).includes("/app/"),
                }],
              },
            },
          },
        },
      },
    },
    server: {
      host: "0.0.0.0",
      allowedHosts: ["terminal.local"],
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        // Managed previews run without a local debugger or interface discovery.
        ...(process.env.SITES_MANAGED_LINUX_CONTAINER === "1" ? { inspectorPort: false as const } : {}),
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: localBindingConfig,
      }),
    ],
  };
});
