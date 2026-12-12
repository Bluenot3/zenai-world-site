import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);
let fixtureNamespace = 0;

async function render(path = "/", environment = {}) {
  // Split Worker chunks share their cache. Give each mocked content fixture its
  // own anonymous key while retaining request-level RPC coalescing.
  if (environment.SUPABASE_PUBLISHABLE_KEY) environment = { ...environment,
    SUPABASE_PUBLISHABLE_KEY: `${environment.SUPABASE_PUBLISHABLE_KEY}-${++fixtureNamespace}` };
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`https://preview.zenai.world${path}`, {
      headers: {
        accept: "text/html",
        host: "preview.zenai.world",
        "x-forwarded-host": "preview.zenai.world",
        "x-forwarded-proto": "https",
      },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
      ...environment,
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("serves brand artwork with an image MIME type even when asset storage does not", async () => {
  for (const file of ["zen-mark-256.webp", "zen-treasury-seal-v2-768.webp", "zen-flow-gyroscope-v2-512.webp", "zen-flow-prism-v2-768.webp"]) {
    const original = await readFile(new URL(`../public/media/${file}`, import.meta.url));
    const response = await render(`/brand-artwork/${file}`, {
      ASSETS: {
        fetch: async request => {
          assert.equal(new URL(request.url).pathname, `/media/${file}`);
          return new Response(original, { headers: { "Content-Type": "application/octet-stream" } });
        },
      },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/webp");
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), original);
  }
  assert.equal((await render("/brand-artwork/zen-mark-9999.webp")).status, 404);
});

test("allows the ChatGPT homepage preview while keeping other routes unframeable", async () => {
  const homepage = await render();
  assert.match(homepage.headers.get("content-security-policy") ?? "", /(?:^|; )frame-ancestors 'self' https:\/\/chatgpt\.com(?:;|$)/);
  assert.equal(homepage.headers.get("x-frame-options"), null);
  for (const path of ["/programs", "/start", "/privacy-policy", "/release.json"]) {
    const response = await render(path);
    assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
    assert.equal(response.headers.get("x-frame-options"), "DENY");
  }
});

test("links the Pioneer story to its intact same-origin growth dashboard with scoped dependencies", async () => {
  const story = await render("/pioneer-outcomes");
  assert.equal(story.status, 200);
  const storyHtml = await story.text();
  assert.match(storyHtml, /Pioneer views/);
  assert.match(storyHtml, /id="pioneer-tab-map"[^>]*aria-selected="true"/);
  for (const label of ["Pioneer map", "Timeline &amp; outcomes", "Access Atlas", "3D U.S. explorer"]) assert.ok(storyHtml.includes(label), label);
  assert.match(storyHtml, /src="\/pioneer-outcomes\/explorer\.html\?section=map"/);

  const original = await readFile(new URL("../public/pioneer-outcomes/growth-data.txt", import.meta.url));
  const dashboard = await render("/pioneer-outcomes/data?style=observatory", {
    ASSETS: { fetch: async request => {
      assert.equal(new URL(request.url).pathname, "/pioneer-outcomes/growth-data.txt");
      return new Response(original, { headers: { "Content-Type": "application/octet-stream" } });
    } },
  });
  assert.equal(dashboard.status, 200);
  assert.equal(dashboard.headers.get("content-type"), "text/html; charset=utf-8");
  assert.deepEqual(Buffer.from(await dashboard.arrayBuffer()), original);
  const policy = dashboard.headers.get("content-security-policy") ?? "";
  assert.match(policy, /font-src 'self' data: https:\/\/fonts\.gstatic\.com/);
  assert.match(policy, /script-src 'self'/);
  assert.doesNotMatch(policy, /cdn\.jsdelivr\.net/);
  assert.match(policy, /frame-ancestors 'self'/);
  assert.equal(dashboard.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.doesNotMatch(story.headers.get("content-security-policy") ?? "", /cdn\.jsdelivr\.net|fonts\.gstatic\.com/);
  const slash = await render("/pioneer-outcomes/data/?style=glass");
  assert.equal(slash.status, 308);
  assert.equal(slash.headers.get("location"), "https://preview.zenai.world/pioneer-outcomes/data?style=glass");
  const html = original.toString();
  assert.match(html, /rel="canonical" href="https:\/\/www\.zenai\.world\/pioneer-outcomes\/data"/);
  assert.match(html, /class="zen-story-return" href="\/pioneer-outcomes"/);
  assert.match(html, /new URL\('\/pioneer-outcomes\/growth-explorer', location.origin\)/);
  assert.doesNotMatch(html, /id="explorerSrc"|\.srcdoc\s*=/);
  assert.match(html, /when: 'Fall 2026', what: '42 states · 12 countries', s: 42, c: 12/);
  assert.doesNotMatch(html, /ai-poneer-program-stats\.vercel\.app|\/ailiteracyyouth|\/group\/parent-portal/);
});

test("server-renders the finished ZEN gateway", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(
    html,
    /<title>ZEN AI Co\. \| AI Literacy Programs &amp; Agentic Systems<\/title>/i,
  );
  assert.match(html, /id="zen-entity-graph"/);
  assert.match(html, /id="zen-homepage-data"/);
  assert.match(html, /"@type":"Organization"/);
  assert.match(html, /"@type":"FAQPage"/);
  assert.match(html, /ZEN AI Co\., in plain language\./);
  assert.match(html, /What is the AI Pioneer Program\?/);
  assert.match(html, /Intelligence/);
  assert.match(html, /real work\./);
  assert.match(html, /A United States First/);
  assert.match(html, /first youth AI literacy program in United States history/i);
  assert.match(html, /National capability record/);
  assert.match(html, /The founding proclamation/);
  assert.match(html, /The credential of capability/);
  assert.match(html, /href="\/pioneer-outcomes"/);
  assert.match(html, /href="\/pioneer-outcomes\/data#why"/);
  // Link can serialize href before class. Require the same anchor, destination and visible label.
  assert.match(html, /<a\b(?=[^>]*\sclass="secondary-button hero-history-button")(?=[^>]*\shref="\/pioneer-outcomes")[^>]*>Explore the Pioneer map<\/a>/);
  assert.match(html, /U.S. Access Atlas/);
  assert.match(html, /src="\/media\/national-first-\d+\.webp"/);
  assert.match(html, /Booz Allen Hamilton invited/);
  assert.match(html, /Boys &amp; Girls Clubs of Greater Washington/);
  assert.match(html, /ages 11 through 18/);
  assert.match(html, /While the field compared approaches/);
  assert.match(html, /Expanded public record forthcoming/);
  assert.match(html, /Sovereign contribution instrument/);
  assert.match(html, /Solana Mainnet/);
  assert.match(html, /79XKtWP7EkLeNqAwKn7jUfkDfNbdXaM1Yn7YQikiQkcf/);
  assert.match(html, /Open Solana wallet/);
  assert.match(html, /Verify on Solana Explorer/);
  assert.match(html, /Send SOL on Solana mainnet only/);
  assert.match(html, /does not purchase[\s\S]{0,180}tax-deductible status/);
  assert.doesNotMatch(html, /Ethereum contribution|Bitcoin contribution|USDC contribution/);
  assert.match(html, /property="og:image" content="https:\/\/www\.zenai\.world\/og\.png"/);
  assert.match(html, /Build better systems\./);
  assert.match(html, /Develop stronger people\./);
  assert.match(html, /Smart Business Solutions/);
  assert.match(html, /Custom AI Applications &amp; Agents/);
  assert.match(html, /Workflow Automation/);
  assert.match(html, /AI Planning &amp; Systems Integration/);
  assert.match(html, /Literacy &amp; Advancement Programs/);
  assert.match(html, /AI Pioneer Program/);
  assert.match(html, /Vanguard Program/);
  assert.match(html, /Adult AI literacy/);
  assert.match(html, /ZEN Homeschool Kit/);
  assert.match(html, /Train-the-Trainer/);
  assert.match(html, /Institutional Programs/);
  assert.match(html, /AI Literacy Constitution/);
  assert.doesNotMatch(html, /class="proof-line"/);
  assert.match(html, /Explore Business Spaces/);
  assert.match(html, /Build with Arsenal/);
  assert.match(
    html,
    /class="hero-actions"[\s\S]{0,600}class="primary-button"[\s\S]{0,400}Build with Arsenal/i,
    "Build with Arsenal must remain the dominant homepage action",
  );
  assert.match(html, /Transform a Business/);
  assert.match(html, /Explore Programs/);
  assert.match(html, /Partner with ZEN/);
  assert.match(html, /href="\/partners\?utm_campaign=partner_with_zen"/);
  assert.doesNotMatch(
    html,
    /Text Genie|Image Studio|Code Agent|Source Explorer|AI Decision Lab|Project Showcase/,
  );
  assert.doesNotMatch(html, /learning modules|guided sections|practical build formats/);
  assert.doesNotMatch(html, /interactive labs|advanced AI systems/i);
  assert.match(html, /Choose where you want to begin\./);
  assert.match(html, /A record of practical delivery/);
  assert.match(html, /Inside the Arsenal operating model/);
  assert.match(html, /What will you/);
  assert.match(html, /make real\?/);
  assert.match(html, /Human agency. Applied intelligence/);
  assert.match(html, /Inside the record/);
  assert.match(html, /Working AI\./);
  assert.doesNotMatch(html, /The public record grows when the evidence is ready\./);
  assert.match(html, /The AI Pioneer learning pathway/);
  assert.match(html, /A school garden guide/);
  for (const stage of ["Learn", "Build", "Deploy", "Prove"]) {
    assert.match(html, new RegExp(`aria-describedby="garden-detail-${stage}"`));
    assert.match(html, new RegExp(`id="garden-detail-${stage}"`));
  }
  assert.doesNotMatch(html, /Historic distinction/);
  assert.match(html, /Human-led by design\./);
  assert.match(html, /Founding credential/);
  assert.match(html, /Founding evidence/);
  assert.match(html, /Arsenal \/ operating system cutaway/);
  assert.match(html, /national-first-\d+\.webp/);
  assert.match(html, /arsenal-capability-engine-(?:v2-)?\d+\.webp/);
  assert.match(html, /Conceptual architecture · no simulated interface/);
  assert.match(html, /Founding evidence · conceptual architecture clearly labeled/);
  assert.match(html, /Intelligence → capability → verified value/);
  assert.doesNotMatch(html, /Controlled system map/);
  assert.match(html, /href="\/start"/);
  assert.match(html, /href="\/ai-literacy-constitution"/);
  assert.match(html, /https:\/\/arsenal\.world/);
  assert.match(html, /https:\/\/arsenal\.world\/programs\/pioneer/);
  assert.match(html, /https:\/\/arsenal\.world\/programs\/vanguard/);
  assert.match(
    html,
    /next=%2Fagents%2Fnew%3Futm_source%3Dzenai\.world%26utm_medium%3Downed%26utm_campaign%3Dbuild_with_arsenal/,
  );
  assert.match(html, /href="\/business-solutions#business-spaces"/);
  assert.doesNotMatch(html, /next=%2Fbusiness-spaces%2Fnew/);
  assert.doesNotMatch(html, /ai-pioneer-courses-20260725\.zenagi\.chatgpt\.site/);
  assert.doesNotMatch(html, /us-ai-literacy\.lovable\.app/);
  assert.doesNotMatch(html, /Explore the historic program/);
  assert.match(html, /href="\/work\?category=accomplishments"/);
  assert.doesNotMatch(html, /aipioneer\.zen\.ai|us\.zenai\.biz\/guest/);
  assert.match(html, /https:\/\/www\.zenai\.world\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/);
});

test("renders the public Partner Command at the canonical ZEN route", async () => {
  const response = await render("/partners");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Partner Command \| ZEN AI Co\.<\/title>/i);
  assert.match(html, /Help businesses grow\./);
  assert.match(html, /Earn through approved partnerships\./);
  assert.match(html, /Commercial partner reward system/);
  assert.match(html, /Two signatures unlock eligibility/);
  assert.match(html, /5–10%/);
  assert.match(html, /Smart Business Solutions/);
  assert.match(html, /Sovereign • Arsenal Local Mode/);
  assert.match(html, /not 300 KB/);
  assert.match(html, /commission-based commercial revenue participation/);
  assert.match(html, /src="\/media\/partners-sovereign-crest-\d+\.webp"/);
  assert.match(html, /https:\/\/arsenal\.world\/partners\/enroll\?program=affiliate_rewards/);
  assert.match(html, /https:\/\/arsenal\.world\/partners\/enroll\?program=commercial_partner/);
  assert.match(html, /General affiliate application/);
  assert.match(html, /Commercial partnership application/);
  assert.doesNotMatch(html, /mailto:|huxley@zenai\.biz/i);
  assert.doesNotMatch(html, /zen-partner-command\.zenagi\.chatgpt\.site/);
});


test("delivers responsive images and resolution-independent home graphics within asset budgets", async () => {
  const response = await render("/");
  const html = await response.text();
  assert.doesNotMatch(html, /<canvas\b/);
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
  assert.ok(images.length > 5);
  for (const image of images) {
    assert.match(image, /width="\d+"/);
    assert.match(image, /height="\d+"/);
    if (image.includes('src="/media/')) {
      // The two approved Arsenal posters intentionally retain their original
      // pixels. Recompressed/rescaled derivatives blur the embedded lettering.
      if (/src="\/media\/arsenal\/(meet-your-fleet|while-you-sleep)-(?:original\.jpg|thumb\.webp)"/.test(image)) {
        assert.match(image, /loading="lazy"/);
        assert.doesNotMatch(image, /srcSet=/i);
      } else if (image.includes('src="/media/zen-the-gap-poster.webp"')) {
        // The customer supplied the complete embed and requested its one exact poster.
        assert.match(image, /width="1920" height="1080"/);
        assert.doesNotMatch(image, /srcSet=/i);
      } else {
        assert.match(image, /srcSet="[^"]+\.webp \d+w/i);
        assert.match(image, /sizes="[^"]+"/);
      }
    }
  }
  assert.ok(images.some(image => image.includes("national-first-") && image.includes('loading="lazy"')));
  assert.ok(images.some(image => image.includes("zen-mark-") && image.includes('fetchPriority="high"')));
  const ids = [...html.matchAll(/\bid="([^"\s]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, "SVG paint references and page anchors must remain unique");
  for (const [asset, maximum] of [
    ["zen-mark-128.webp", 10_000],
    ["zen-mark-512.webp", 30_000],
    ["national-first-960.webp", 300_000],
  ]) {
    const { size } = await stat(new URL(`../public/media/${asset}`, import.meta.url));
    assert.ok(size < maximum, `${asset} exceeds its display download budget`);
  }
  for (const name of ["meet-your-fleet", "while-you-sleep"]) {
    const { size } = await stat(new URL(`../public/media/arsenal/${name}-original.jpg`, import.meta.url));
    assert.ok(size < 900_000, `${name} original exceeds the full-detail poster budget`);
  }
});

test("self-hosts gateway fonts from deployable public URLs", async () => {
  const [layoutSource, globalsSource] = await Promise.all([
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.doesNotMatch(layoutSource, /next\/font/);
  assert.match(globalsSource, /url\("\/fonts\/cormorant-garamond-latin\.woff2"\)/);
  assert.match(globalsSource, /url\("\/fonts\/manrope-latin\.woff2"\)/);
  await Promise.all([
    access(new URL("../public/fonts/cormorant-garamond-latin.woff2", import.meta.url)),
    access(new URL("../public/fonts/manrope-latin.woff2", import.meta.url)),
    access(new URL("../public/fonts/space-mono-latin-400.woff2", import.meta.url)),
    access(new URL("../public/fonts/space-mono-latin-700.woff2", import.meta.url)),
  ]);
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.doesNotMatch(await response.text(), /file:\/\/\//i);
});

test("the public start route hands directly to Arsenal without intake friction", async () => {
  const response = await render("/start");
  assert.equal(response.status, 200);
  const html = await response.text();

  assert.match(html, /Arsenal is ZEN(?:&#x27;|&apos;|')s operating platform/i);
  assert.match(html, /Activate \/ Sign in with Arsenal/);
  assert.match(html, /One ZEN identity\. Arsenal powers the operating environment\./);
  assert.match(
    html,
    /https:\/\/arsenal\.world\/login\?next=%2Fdashboard%3Futm_source%3Dzenai\.world%26utm_medium%3Downed%26utm_campaign%3Dzen_start/,
  );
  assert.match(html, /data-zen-next="\/dashboard"/);
  assert.match(html, /data-zen-campaign="zen_start"/);
  assert.doesNotMatch(
    html,
    /Start with context|guided intake|arrival brief|Email this brief|huxley@zenai\.biz|mailto:/i,
  );
  assert.doesNotMatch(html, /<(?:form|input|textarea|select)\b/i);
});
test("renders canonical admin-managed ZEN pages with a safe home fallback", async () => {
  const originalFetch = globalThis.fetch;
  let managedHomeEnabled = false;
  const timestamp = "2026-08-01T20:00:00.000Z";
  const navigation = [
    {
      id: "10000000-0000-4000-8000-000000000001",
      site_key: "zen_world",
      page_role: "page",
      slug: "managed-lab",
      title: "Managed Lab",
      description: "A page published from the Arsenal admin control plane.",
      status: "published",
      nav_group: "Knowledge",
      parent_tab: null,
      nav_label: "Managed Lab",
      sort_order: 10,
      icon: "Layout",
      visibility: "public",
      open_in_nav: true,
      nav_locations: ["header", "footer"],
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];
  const page = {
    ...navigation[0],
    page_type: "ai_html",
    embed_url: null,
    content_html: "<section><h2>Managed runtime content</h2><a href=\"https://us-ai-literacy.lovable.app/guide?program_id=vanguard\">Protected Program</a></section>",
    embed_blocks: [],
    layout_config: {
      frame: "contained",
      gap: 24,
      background: "default",
      chrome: "arsenal",
      columns: 1,
    },
  };
  const protectedEmbed = {
    ...page,
    id: "10000000-0000-4000-8000-000000000004",
    slug: "managed-program",
    title: "Managed Program",
    page_type: "iframe",
    embed_url: "https://ai-pioneer-courses-20260725.zenagi.chatgpt.site/programs/pioneer/preview",
    content_html: "",
  };
  const home = {
    ...page,
    id: "10000000-0000-4000-8000-000000000002",
    page_role: "home",
    slug: "home",
    title: "Managed ZEN Home",
    nav_label: "Managed ZEN Home",
    nav_locations: [],
    content_html: "<section><h2>Home override is live</h2></section>",
  };
  const announcement = {
    id: "10000000-0000-4000-8000-000000000003",
    title: "A new capability is live",
    body: "Read the release record and enter the next chapter.",
    type: "banner",
    priority: "high",
    style: {
      bg: "#071b28",
      text: "#f4fbf8",
      status: "published",
      cta_label: "Read the release",
      cta_action: "/work",
    },
    starts_at: timestamp,
    ends_at: null,
    is_dismissible: true,
    created_at: timestamp,
    updated_at: timestamp,
  };

  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!url.startsWith("https://managed-content.example/rest/v1/rpc/")) {
      return originalFetch(input, init);
    }

    if (url.endsWith("/list_visible_admin_site_pages_for_nav")) {
      return Response.json(navigation);
    }
    if (url.endsWith("/get_visible_admin_site_home")) {
      return Response.json(managedHomeEnabled ? [home] : []);
    }
    if (url.endsWith("/get_visible_admin_site_page")) {
      const body = JSON.parse(String(init?.body ?? "{}"));
      return Response.json(
        body.requested_slug === page.slug
          ? [page]
          : body.requested_slug === protectedEmbed.slug ? [protectedEmbed] : [],
      );
    }
    if (url.endsWith("/get_visible_zen_site_publication")) {
      return Response.json([{ id: "10000000-0000-4000-8000-000000000005", revision: 3, content: {
        eyebrow: "Controlled from Arsenal Admin",
        headline: "Intelligence, operated from Arsenal.",
        subheadline: "A structured public message with bounded destinations.",
        primary_destination: "ARSENAL_BUILD",
        secondary_destination: "BUSINESS_TRANSFORM",
      }, seo: {}, published_at: timestamp }]);
    }
    if (url.endsWith("/get_visible_zen_campaign")) return Response.json([]);
    if (url.endsWith("/list_visible_site_announcements")) {
      return Response.json([announcement]);
    }
    return new Response("Not found", { status: 404 });
  };

  const environment = {
    SUPABASE_URL: "https://managed-content.example",
    SUPABASE_PUBLISHABLE_KEY: "public-test-key",
  };

  try {
    const fallback = await render("/", environment);
    assert.equal(fallback.status, 200);
    const fallbackHtml = await fallback.text();
    assert.match(fallbackHtml, /Intelligence/);
    assert.match(fallbackHtml, /href="\/managed-lab"/);
    assert.match(fallbackHtml, /Controlled from Arsenal Admin/);
    const headline = fallbackHtml.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? "";
    assert.equal(headline.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(), "Intelligence, operated from Arsenal.");
    assert.match(fallbackHtml, /A new capability is live/);
    assert.match(fallbackHtml, /Read the release record/);
    assert.match(fallbackHtml, /data-zen-announcement-id=/);
    assert.match(fallbackHtml, /href="\/work"/);

    const managed = await render("/managed-lab", environment);
    assert.equal(managed.status, 200);
    const managedHtml = await managed.text();
    assert.match(managedHtml, /Managed Lab/);
    assert.match(managedHtml, /Managed runtime content/);
    assert.match(managedHtml, /sandbox="allow-scripts"/);
    assert.doesNotMatch(managedHtml, /allow-same-origin/);
    assert.match(managedHtml, /arsenal\.world\/programs\/vanguard/);
    assert.doesNotMatch(managedHtml, /us-ai-literacy\.lovable\.app/);

    const protectedProgram = await render("/managed-program", environment);
    assert.equal(protectedProgram.status, 200);
    const protectedProgramHtml = await protectedProgram.text();
    assert.match(protectedProgramHtml, /Protected ZEN Programs open through Arsenal/);
    assert.match(protectedProgramHtml, /arsenal\.world\/programs\/pioneer/);
    assert.doesNotMatch(protectedProgramHtml, /<iframe[^>]+ai-pioneer-courses/i);
    assert.doesNotMatch(protectedProgramHtml, /ai-pioneer-courses-20260725\.zenagi\.chatgpt\.site/);

    managedHomeEnabled = true;
    const managedHome = await render("/", environment);
    assert.equal(managedHome.status, 200);
    const managedHomeHtml = await managedHome.text();
    assert.match(managedHomeHtml, /Managed ZEN Home/);
    assert.match(managedHomeHtml, /Home override is live/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("serves the frictionless Arsenal transition and AI literacy charter", async () => {
  const start = await render("/start");
  assert.equal(start.status, 200);
  const startHtml = await start.text();
  assert.match(startHtml, /Activate \/ Sign in with Arsenal/);
  assert.match(startHtml, /One ZEN identity/);
  assert.doesNotMatch(startHtml, /Start with context|Business or organization|arrival brief/i);

  const constitution = await render("/ai-literacy-constitution");
  assert.equal(constitution.status, 200);
  const constitutionHtml = await constitution.text();
  assert.match(constitutionHtml, /AI Literacy/);
  assert.match(constitutionHtml, /Human agency is the first capability\./);
  assert.match(constitutionHtml, /Living public draft/);

  const missingWork = await render("/work/not-a-real-page");
  assert.equal(missingWork.status, 404);
});

test("keeps public Program discovery open and protected delivery in Arsenal", async () => {
  const programs = await render("/programs");
  assert.equal(programs.status, 200);
  const programsHtml = await programs.text();
  assert.match(programsHtml, /AI Pioneer Program/);
  assert.match(programsHtml, /ZEN Vanguard/);
  assert.match(programsHtml, /Homeschool AI Kit/);
  assert.match(programsHtml, /Train-the-Trainer/);
  assert.match(programsHtml, /Institutional Programs/);
  assert.match(programsHtml, /Public understanding\. Protected delivery\./);
  assert.match(
    programsHtml,
    /https:\/\/arsenal\.world\/programs\/pioneer/,
  );
  assert.match(
    programsHtml,
    /https:\/\/arsenal\.world\/programs\/vanguard/,
  );
  assert.doesNotMatch(programsHtml, /ai-pioneer-courses-20260725\.zenagi\.chatgpt\.site/);
  assert.doesNotMatch(programsHtml, /us-ai-literacy\.lovable\.app/);
});

test("uses explicit former-Wix mappings without wildcard product redirects", async () => {
  const pioneer = await render("/programs/pioneer");
  assert.equal(pioneer.status, 308);
  assert.equal(
    pioneer.headers.get("location"),
    "https://preview.zenai.world/programs#pioneer",
  );

  const approvedChallenge = await render(
    "/challenge-page/bb4918ca-0eea-4952-beea-53547a7bde92",
  );
  assert.equal(approvedChallenge.status, 308);
  assert.equal(
    approvedChallenge.headers.get("location"),
    "https://preview.zenai.world/programs#pioneer",
  );

  const unknownChallenge = await render("/challenge-page/not-in-the-approved-map");
  assert.equal(unknownChallenge.status, 404);

  const unknownProduct = await render("/product-page/not-in-the-approved-map");
  assert.equal(unknownProduct.status, 404);

  const pricing = await render("/pricing");
  assert.equal(pricing.status, 308);
  assert.equal(
    pricing.headers.get("location"),
    "https://arsenal.world/login?next=" + encodeURIComponent("/pricing?utm_source=zenai.world&utm_medium=migration&utm_campaign=wix_migration"),
  );

  const marketplace = await render("/category/all-products");
  assert.equal(marketplace.status, 308);
  assert.equal(
    marketplace.headers.get("location"),
    "https://arsenal.world/login?next=" + encodeURIComponent("/marketplace?utm_source=zenai.world&utm_medium=migration&utm_campaign=wix_migration"),
  );
  assert.match(pricing.headers.get("location") ?? "", /\/login\?next=/);
  assert.match(marketplace.headers.get("location") ?? "", /\/login\?next=/);

  const groupPost = await render("/group/example/discussion/unapproved-post");
  assert.equal(groupPost.status, 410);
  assert.match(await groupPost.text(), /former Wix community post/);

  assert.match(
    pioneer.headers.get("content-security-policy") ?? "",
    /frame-ancestors 'none'/,
  );
});

test("serves the public archive and preserves compatibility links", async () => {
  const privacy = await render("/privacy-policy");
  assert.equal(privacy.status, 200);
  assert.match(await privacy.text(), /Privacy Policy/);

  const dossier = await render("/legacy-dossier");
  assert.equal(dossier.status, 200);
  const dossierHtml = await dossier.text();
  assert.match(dossierHtml, /ZEN Legacy/);
  assert.match(dossierHtml, /ffed4cc81b735d7ddc164ca3c851f9fffb12ae04f23598d7a0b7110212c6a578/i);
  assert.match(dossierHtml, /ZEN-PD-2023-2025-v2/);

  const gallery = await render("/gallery");
  assert.equal(gallery.status, 200);
  const galleryHtml = await gallery.text();
  assert.match(galleryHtml, /ZEN field/);
  assert.match(galleryHtml, /Steam the Block 2024/);

  const dossierAlias = await render("/legacydossier");
  assert.equal(dossierAlias.status, 308);
  assert.equal(
    dossierAlias.headers.get("location"),
    "https://preview.zenai.world/legacy-dossier",
  );

  const favicon = await render("/favicon.ico");
  assert.equal(favicon.status, 308);
  assert.equal(
    favicon.headers.get("location"),
    "https://preview.zenai.world/favicon.svg",
  );
});

test("removes starter-only preview infrastructure", async () => {
  const [
    page,
    layout,
    packageJson,
    hub,
    css,
    contentServer,
    contentRenderer,
    managedServer,
    managedRenderer,
    managedRoute,
    analyticsRuntime,
    announcementRuntime,
    announcementServer,
    heritageArchive,
  ] =
    await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../app/zen-hub.tsx", import.meta.url), "utf8"),
    Promise.all([readFile(new URL("../app/globals.css", import.meta.url), "utf8"), readFile(new URL("../app/home-globals.css", import.meta.url), "utf8")]).then(parts => parts.join("\n")),
    readFile(new URL("../app/work/content.server.ts", import.meta.url), "utf8"),
    readFile(
      new URL("../app/work/site-page-renderer.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../app/managed-pages.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/managed-page-renderer.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/[slug]/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/site-analytics.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/site-announcement-banner.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/site-announcements.server.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/heritage-archive.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /getManagedZenHome/);
  assert.match(page, /<ZenHub[\s\S]*managedNavigation=/);
  assert.match(layout, /metadataBase: new URL\(ZEN_CANONICAL_ORIGIN\)/);
  assert.match(layout, /ZEN_ENTITY_GRAPH/);
  assert.match(hub, /GuillocheField/);
  assert.match(hub, /HomeNavigation/);
  const navigation = await readFile(new URL("../app/home-navigation.tsx", import.meta.url), "utf8");
  assert.match(navigation, /DestinationDrawer/);
  assert.match(hub, /CompanyPortfolio/);
  assert.match(hub, /HeritageArchive/);
  assert.match(heritageArchive, /ZEN Legacy Dossier/);
  assert.match(hub, /CurrencyRail/);
  assert.match(hub, /CapabilityArt/);
  assert.match(hub, /HomeEffects/);
  const effects = await readFile(new URL("../app/home-effects.tsx", import.meta.url), "utf8");
  assert.match(effects, /IntersectionObserver/);
  assert.match(css, /ecosystem-atlas/);
  assert.match(css, /standard-certificate/);
  assert.match(css, /issuance-section/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(contentServer, /site_publications/);
  assert.match(contentRenderer, /sandbox="allow-scripts"/);
  assert.match(contentRenderer, /allowEmbed/);
  assert.match(managedServer, /list_visible_admin_site_pages_for_nav/);
  assert.match(managedServer, /get_visible_admin_site_page/);
  assert.match(managedServer, /get_visible_admin_site_home/);
  assert.match(managedServer, /requested_site_key: ZEN_SITE_KEY/);
  assert.match(managedRenderer, /sandbox="allow-scripts"/);
  assert.doesNotMatch(managedRenderer, /allow-same-origin/);
  assert.match(managedRoute, /dynamic = "force-dynamic"/);
  assert.match(hub, /managedHeaderItems/);
  assert.match(hub, /<ZenCornerLogo position="tl" \/>/);
  assert.match(hub, /<ZenCornerLogo position="tr" \/>/);
  assert.match(hub, /src="\/zen-brand-logo-stencil\.png"/);
  assert.doesNotMatch(hub, /WireZenCornerMark/);
  assert.doesNotMatch(hub, /corner-wire-mark/);
  assert.match(hub, /<SpectralTreasuryThread \/>/);
  assert.match(hub, /security-thread__prism/);
  assert.match(hub, /<FlowSculpture kind=/);
  assert.doesNotMatch(hub, /security-thread__packet-label|security-thread__microtype/);
  assert.match(hub, /className="seal-spectrum"/);
  assert.match(hub, /className="treasury-fiber-field"/);
  assert.doesNotMatch(hub, /corner corner--tl">Z</);
  assert.doesNotMatch(hub, /corner corner--tr">AI</);
  assert.match(layout, /listVisibleZenSiteAnnouncements/);
  assert.match(layout, /<ZenSiteAnalytics \/>/);
  assert.match(analyticsRuntime, /G-F85YFS8ZPK/);
  assert.match(analyticsRuntime, /allow_google_signals: false/);
  assert.match(analyticsRuntime, /analytics_storage: "denied"/);
  assert.match(await readFile(new URL("../lib/browser-session.ts", import.meta.url), "utf8"), /globalPrivacyControl/);
  assert.doesNotMatch(analyticsRuntime, /page_location:\s*window\.location\.href/);
  assert.match(analyticsRuntime, /announcement_impression/);
  assert.match(analyticsRuntime, /outbound_click/);
  assert.match(announcementRuntime, /announcement_dismissed/);
  assert.match(announcementServer, /list_visible_site_announcements/);
  assert.match(announcementServer, /requested_site_key: ZEN_SITE_KEY/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.doesNotMatch(page, /codex-preview|SkeletonPreview/);

  await assert.rejects(
    access(new URL("../app/_sites-preview/", import.meta.url)),
  );
  await access(new URL("../public/zen-mark.png", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
  await access(new URL("../public/national-first.png", import.meta.url));
  await access(new URL("../public/arsenal-capability-engine.jpg", import.meta.url));
  await access(new URL("../public/gallery/archive-08.jpg", import.meta.url));
  await access(
    new URL(
      "../public/legacy-dossier/record-case/2023-2025/ZEN_AI_Pioneer_Proof_Dossier_2023-2025%20(2).pdf",
      import.meta.url,
    ),
  );
  await assert.rejects(
    access(new URL("public/_sites-preview", templateRoot)),
  );
});

test("guards public embed surfaces and migration terminology", async () => {
  const [managedRenderer, workRenderer, programLinks, worker, migrationLedger] =
    await Promise.all([
      readFile(new URL("../app/managed-page-renderer.tsx", import.meta.url), "utf8"),
      readFile(new URL("../app/work/site-page-renderer.tsx", import.meta.url), "utf8"),
      readFile(new URL("../lib/program-access-links.ts", import.meta.url), "utf8"),
      readFile(new URL("../worker/index.ts", import.meta.url), "utf8"),
      readFile(
        new URL("../docs/ZENAI_WORLD_WIX_MIGRATION.md", import.meta.url),
        "utf8",
      ),
    ]);

  assert.match(managedRenderer, /isDirectProgramContentUrl/);
  assert.match(managedRenderer, /gateZenPublicHtml/);
  assert.match(workRenderer, /isDirectProgramContentUrl/);
  assert.match(workRenderer, /!directProgram/);
  assert.match(workRenderer, /gateZenPublicHtml/);
  assert.match(programLinks, /PROGRAM_LOGIN_LINKS/);
  assert.match(programLinks, /buildArsenalLoginUrl/);
  assert.doesNotMatch(worker, /product-page/);
  assert.doesNotMatch(
    [programLinks, worker, migrationLedger].join("\n"),
    /legacy_redirect|legacyPath|legacyDestination|legacyUser|legacyCourse|isLegacy/,
  );
  assert.match(migrationLedger, /Every individual `\/product-page\/\*` URL/);
});

test("uses a typed revenue destination registry and controlled homepage reader", async () => {
  const [destinations, page, server] = await Promise.all([
    readFile(new URL("../lib/program-access-links.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/site-control.server.ts", import.meta.url), "utf8"),
  ]);

  for (const key of [
    "ARSENAL_BUILD",
    "BUSINESS_TRANSFORM",
    "PROGRAMS",
    "PARTNER",
    "PRICING",
    "MARKETPLACE",
    "OPERATOR",
    "COMMAND_BY_TEXT",
  ]) {
    assert.match(destinations, new RegExp(key));
  }
  assert.match(destinations, /ZEN_DESTINATIONS/);
  assert.match(destinations, /utm_source/);
  assert.match(destinations, /utm_campaign/);
  assert.match(destinations, /next=/);
  assert.match(destinations, /ARSENAL_BUILD[\s\S]*path: "\/agents\/new"/);
  assert.match(destinations, /PRICING[\s\S]*path: "\/pricing", requiresAuth: true/);
  assert.match(destinations, /MARKETPLACE[\s\S]*path: "\/marketplace", requiresAuth: true/);
  assert.match(destinations, /COMMAND_BY_TEXT[\s\S]*path: "\/command"/);
  assert.match(page, /getZenSiteControl/);
  assert.match(page, /getZenHomepageResources/);
  assert.match(page, /siteControl=/);
  assert.match(server, /get_visible_zen_site_publication/);
  assert.match(server, /get_visible_zen_campaign/);
  assert.doesNotMatch(
    [destinations, page, server].join("\n"),
    /legacy_redirect|legacyPath|legacyDestination|legacyUser|legacyCourse|isLegacy/,
  );
});

test("renders published Command Center SEO without trusting invalid URLs", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.endsWith("/rest/v1/rpc/get_visible_zen_site_publication")) {
      return Response.json([
        {
          id: "10000000-0000-4000-8000-000000000090",
          revision: 4,
          content: {
            featured_capability: "Command by Text",
            featured_business_solution: "Operational intelligence",
            featured_program: "ZEN Vanguard",
            announcement_enabled: false,
            section_order: ["final_router", "arsenal_story", "business_solutions", "capability_loop", "programs", "proof"],
            section_visibility: { programs: false },
            final_destination: "COMMAND_BY_TEXT",
            featured_media_id: "20000000-0000-4000-8000-000000000010",
          },
          seo: {
            title: "ZEN Operations | Controlled",
            description: "Published from the bounded Arsenal control plane.",
            canonical: "https://www.zenai.world/",
            og_image: "https://www.zenai.world/controlled-og.png",
          },
        },
      ]);
    }
    if (url.endsWith("/rest/v1/rpc/get_visible_zen_campaign")) {
      return Response.json([
        {
          slug: "controlled-focus",
          seo: {
            title: "ZEN Campaign Focus",
            canonical: "https://preview:access@us-ai-literacy.lovable.app/guide",
            og_image: "https://preview:access@ai-pioneer-courses-20260725.zenagi.chatgpt.site/preview.png",
          },
        },
      ]);
    }
    if (url.endsWith("/rest/v1/rpc/list_visible_site_announcements")) {
      return Response.json([{
        id: "10000000-0000-4000-8000-000000000091",
        title: "This announcement is disabled by homepage control",
        body: "It must not render.",
        type: "banner",
        priority: "normal",
        is_dismissible: true,
        starts_at: "2026-08-13T12:00:00.000Z",
        updated_at: "2026-08-13T12:00:00.000Z",
        style: {},
      }]);
    }
    if (url.endsWith("/rest/v1/rpc/list_visible_zen_public_media")) {
      return Response.json([{
        id: "20000000-0000-4000-8000-000000000010",
        title: "Arsenal command surface",
        media_kind: "image",
        public_url: "https://cdn.example/approved-arsenal.png",
        alt_text: "Real Arsenal command surface showing an agent workflow.",
      }]);
    }
    if (url.includes("/rest/v1/rpc/")) return Response.json([]);
    return originalFetch(input);
  };

  try {
    const response = await render("/", {
      SUPABASE_URL: "https://managed-content.example",
      SUPABASE_PUBLISHABLE_KEY: "public-test-key",
    });
    const html = await response.text();
    assert.match(html, /<title>ZEN Campaign Focus<\/title>/);
    assert.match(
      html,
      /name="description" content="Published from the bounded Arsenal control plane\."/,
    );
    assert.match(
      html,
      /rel="canonical" href="https:\/\/www\.zenai\.world\/"/,
    );
    assert.match(
      html,
      /property="og:image" content="https:\/\/www\.zenai\.world\/controlled-og\.png"/,
    );
    assert.doesNotMatch(
      html,
      /ai-pioneer-courses-20260725\.zenagi\.chatgpt\.site|us-ai-literacy\.lovable\.app/,
    );
    assert.match(html, /Command by Text/);
    assert.match(html, /Operational intelligence/);
    assert.match(html, /ZEN Vanguard/);
    assert.match(html, /data-home-section="final_router"[^>]*style="order:0"/);
    assert.match(html, /Arsenal \/ Intelligent Operations Platform/);
    assert.match(html, /src="https:\/\/cdn\.example\/approved-arsenal\.png"/);
    assert.match(html, /Actual Arsenal interface · no simulated telemetry/);
    assert.match(html, /data-zen-cta="arsenal-product-stage-primary"/);
    assert.match(html, /data-home-section="programs"[^>]*hidden=""/);
    assert.match(html, /next=%2Fcommand%3Futm_source%3Dzenai\.world/);
    assert.doesNotMatch(html, /This announcement is disabled by homepage control/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("coalesces repeated anonymous homepage public RPC reads", async () => {
  const originalFetch = globalThis.fetch;
  const rpcCalls = [];
  globalThis.fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://fanout-control.example/rest/v1/rpc/")) {
      rpcCalls.push(url.slice(url.lastIndexOf("/") + 1));
      return Response.json([]);
    }
    return originalFetch(input);
  };

  try {
    const response = await render("/", {
      SUPABASE_URL: "https://fanout-control.example",
      SUPABASE_PUBLISHABLE_KEY: "public-test-key",
    });
    assert.equal(response.status, 200);
    assert.ok(
      rpcCalls.length <= 7,
      `expected at most 7 coalesced public RPC reads, received ${rpcCalls.length}: ${rpcCalls.join(", ")}`,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
test("exposes only public release metadata to the Arsenal production origin", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("release-cors-test", "release-" + process.pid + "-" + Date.now());
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("https://www.zenai.world/release.json"),
    { ASSETS: { fetch: async () => Response.json({ sha: "abc1234" }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );

  assert.equal(response.headers.get("access-control-allow-origin"), "https://arsenal.world");
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("advertises the canonical www host in discovery artifacts", async () => {
  const sitemapSource = await readFile(new URL("../app/sitemap.ts", import.meta.url), "utf8");
  const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");
  const llms = await readFile(new URL("../public/llms.txt", import.meta.url), "utf8");
  const llmsFull = await readFile(new URL("../public/llms-full.txt", import.meta.url), "utf8");

  assert.match(sitemapSource, /const base = "https:\/\/www\.zenai\.world"/);
  assert.match(sitemapSource, /"\/partners"/);
  assert.doesNotMatch(sitemapSource, /const base = "https:\/\/zenai\.world"/);
  assert.match(robots, /Sitemap: https:\/\/www\.zenai\.world\/sitemap\.xml/);
  assert.match(robots, /User-agent: OAI-SearchBot[\s\S]*Allow: \//);
  assert.match(robots, /User-agent: PerplexityBot[\s\S]*Allow: \//);
  assert.doesNotMatch(robots, /Sitemap: https:\/\/zenai\.world\/sitemap\.xml/);
  assert.match(llms, /Canonical website: https:\/\/www\.zenai\.world\//);
  assert.match(llms, /ZEN Legacy Dossier/);
  assert.match(llmsFull, /Do not infer enrollment, credential issuance, customer outcomes/);
});

test("canonicalizes the production apex to www without changing preview hosts", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("canonical-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("https://zenai.world/programs?utm_campaign=canonical-test", {
      headers: { host: "zenai.world", "x-forwarded-host": "zenai.world", "x-forwarded-proto": "https" },
    }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );

  assert.equal(response.status, 308);
  assert.equal(
    response.headers.get("location"),
    "https://www.zenai.world/programs?utm_campaign=canonical-test",
  );
});

test("bounds anonymous funnel events at the same-origin Worker proxy", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("funnel-test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const originalFetch = globalThis.fetch;
  let upstreamBody = null;
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.endsWith("/rest/v1/rpc/record_zen_funnel_event")) {
      upstreamBody = JSON.parse(String(init?.body ?? "{}"));
      return Response.json("10000000-0000-4000-8000-000000000099");
    }
    return originalFetch(input, init);
  };

  const environment = {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    SUPABASE_URL: "https://managed-content.example",
    SUPABASE_PUBLISHABLE_KEY: "public-test-key",
  };
  const context = { waitUntil() {}, passThroughOnException() {} };

  try {
    const accepted = await worker.fetch(
      new Request("https://preview.zenai.world/api/zen-funnel", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://preview.zenai.world" },
        body: JSON.stringify({
          event_type: "destination_handoff",
          session_id: "10000000-0000-4000-8000-000000000099",
          source_page: "/",
          cta_id: "homepage-hero-primary",
          destination_key: "ARSENAL_BUILD",
          destination_path: "/login",
        }),
      }),
      environment,
      context,
    );
    assert.equal(accepted.status, 202);
    assert.equal(upstreamBody.requested_event_type, "destination_handoff");
    assert.equal(upstreamBody.requested_destination_key, "ARSENAL_BUILD");
    assert.equal("user_id" in upstreamBody, false);

    const rejected = await worker.fetch(
      new Request("https://preview.zenai.world/api/zen-funnel", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "https://preview.zenai.world" },
        body: JSON.stringify({ event_type: "paid_plan", session_id: "guessed", source_page: "/" }),
      }),
      environment,
      context,
    );
    assert.equal(rejected.status, 400);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
