# ZEN Weekly Issue #200 — Reader stability and navigation implementation

**Status:** Production implementation specification, not deployed application code.
**Prepared:** 2026-11-18.
**Canonical issue:** `3d64f3e5-2906-4029-a977-b547346ed66f`.
**Existing Sites project:** `appgprj_6a64ff7e03ac81918d3786638fefc8c2`.
**Production article:** https://www.zenai.world/zen-weekly/when-the-system-that-runs-the-world-fails-microsoft-s-cascade-tsmc-s-data-breach--3d64f3e5-2906-4029-a977-b547346ed66f

## Non-negotiable integrity

- Do not remove, shorten, reorder, rewrite, unpublish, or mutate any original section, numbered update, citation, asset, correction or article title.
- Section `4b065c85-d9d9-4667-b8f9-9310848105b6`, position 0: exactly 69,617 characters, MD5 `0ee4958307125d7a81c2a9476a2be878`.
- Reader's Desk `b5778b6d-b61d-4834-acfa-fd257a062fcf`, position -1: MD5 `183df66426b865e68ad63beb893a9beb`, date snapshot unchanged.
- Updates 001–072 at positions 1–72 were present as of initial inspection. Always re-query newest published sections before building.
- A navigation-only published markdown section at position -2, ID `0d3e8203-9e0f-4bc6-a5f8-70df4cf0f9cf`, was added 2026-11-18. This is **not** Update 073; its visible formatting revisions are recorded inside it. Preserve its editorial trail, or supersede navigation only with an explicit dated version.
- No changes to Issue #197 or any other issue. Do not create or fork another issue.

## Verified current technical problem

OpenAI Sites public route serves a Next.js/Vinext app. A fresh HTML inspection showed:

- Entire longform is server-rendered in one response, originally about **1.15 MB HTML** across **74 sections, ~587 headings** and **23 visual figures**. After adding the navigation-only section and absolute link URLs, the page is about **1.21 MB HTML**.
- The live page has generated but unstable ordinal section IDs such as `weekly-section-1` and heading IDs such as `weekly-section-3-heading-30`. Prepending a navigation section changed the ordinal IDs.
- Markdown link URLs consisting only of fragments (`#weekly-section-75`) are stripped by the site renderer, leaving plain text. Canonical absolute URLs with fragments render as clickable links, but *every one* opens with `target="_blank"` — unusable for high-frequency in-page navigation.
- On the live reader navigator 216 links resolve to 104 unique verified target IDs; this is a working temporary index, not a performance fix.
- As checked, GitHub repo `Bluenot3/zenai-world-site` has only `README.md` on `main`, despite that README's reference to source paths. Do not assume the source code is there, or claim pushing a README deploys to Sites. Retrieve actual source from the existing Sites project before changing the production renderer.

## Implement in existing Sites source — no separate article, no content rewrites

1. **Lightweight first paint.** SSR article masthead, short Reader's Desk and chapter metadata only; do not place 900K+ characters of article bodies plus one modal/dialog per image into the initial DOM. Preserve public search discoverability: support a server-rendered canonical full-content archive mode or individually addressable server-rendered chapter views with correct canonical/robots behavior. No loss of public access to any byte of source text.
2. **Structured chapter index.** Query published sections with `id, position, heading, updated_at, excerpt, content length` and construct a topic navigator (FAA/aviation; cloud and AI; cyber/vendor supply chain; banking/Bitcoin; grid/industrial; maritime/military; official findings/forecasts) plus chronological update index. Do not identify chronology as causation. Include all 22 Roman original major chapters, all nested source headings, and every numbered update.
3. **Stable deep links.** Use stable anchors from section UUID/position (e.g., `#section-4b065c85-...`, `#update-072`, `#original-chapter-III`) rather than render-array indices. Keep old `weekly-section-N` anchors working through aliases or redirect mapping. Allow same-document `#hash` links in the Markdown link sanitizer (strict fragment allowlist); render them as `<a href="#...">...</a>` with no `target="_blank"`. External links continue to use safe `target="_blank" rel="noopener noreferrer"`.
4. **Deferred body loading.** Load/read individual section bodies only when reader selects them; use existing authenticated server-side Supabase integration and publicly authorized RPCs. Do not expose service-role credentials or private RLS records. Cache immutable published versions and invalidate on new section insert. Support “Open complete archive” as an explicit choice. Allow multiple sections open if the reader is comparing evidence and corrections.
5. **Sticky but subtle navigation.** Desktop left TOC with readable theme filters and current-section highlight; mobile bottom “Chapters” drawer with accessible modal controls. Provide chapter search, “Jump to latest,” “Back to contents,” Previous/Next, open-all/close-all, and date-sorted chronological mode. Show update provenance, date and confidence in headings where already available, not invented.
6. **Stable scroll, reading state, and keyboard access.** Update the hash/history without full reload, focus targeted headings (`tabindex=-1`) and restore scroll on Back/Forward. Support reduced motion. Keep reading position in the URL when possible; avoid mandatory external storage. Test keyboard, screen reader, 320px layout, and iOS Safari.
7. **Render performance and media.** Avoid rendering dozens of large Markdown ASTs/dialogs at first paint. Reuse one lazily mounted image viewer. Set `loading="lazy"`, `decoding="async"` for noncritical images, preload only one essential image, and preserve existing image URLs/alt/captions. Defer heavyweight tables and infographics. Measure LCP, INP, long tasks, JS size, memory and scroll FPS on real mobile widths.
8. **Search without fetching everything.** Build a compact heading/topic/date index from public section metadata; only fetch full text on explicit search/filter or use indexed server search with per-section excerpt/highlights, avoiding a 900K+ text payload on initial load.
9. **Support versioned navigation.** The current position -2 navigation is a stopgap; render a native TOC derived from data and keep the existing navigation content intact for record continuity, or visibly supersede it as a versioned access layer. Do not alter protected section fingerprints.

## Acceptance tests / release gate

- Database check before and after: exact issue remains `weekly/published`; original MD5 and length match; Reader's Desk MD5 matches; aggregate hash of all previously published sections unchanged; all update headings and bodies available in the same order.
- Navigation checks: all original 30 heading targets + all published update targets resolve; same-page chapter links do not open a new tab; deep links and Back work after refresh and on iOS.
- Initial HTML response materially smaller than the baseline ~1.21 MB with the *complete* article still accessible through an explicit full-content mode or indexable server-rendered chapter routes; document exact network and JS payloads before/after.
- No duplicated update 073, no Issue 197 change, no broken image/lightbox/citation links.
- Test responsive TOC at phone/tablet/desktop widths and accessibility with keyboard and screen reader.
- Deploy only through **the existing OpenAI Sites project and its production release workflow**, after build/test and a rollback-ready saved version. A GitHub commit alone does not deploy to this site.
- Verify fresh live page with Firecrawl `maxAge=0` (or JS-rendered TinyFish with `ttl=0`); verify the protected infographic and any new hosted assets by actual HTTP 200 response.
