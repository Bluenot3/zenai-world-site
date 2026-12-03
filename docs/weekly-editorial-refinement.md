# ZEN editorial and site refinement

Draft only. No production deployment, DNS change, checkout, notification activation or Arsenal synchronization is included.

## ZEN Weekly articles

The article presenter now uses a cover-led editorial opening, responsive headline sizing, author identity, source dates, original topic tags and an edition folio. Covers retain their complete image. The reader has an active contents guide, section permalinks, text sizes from 90–130%, article-body progress, visible share feedback with a selectable-link fallback, print styling, an end-of-edition note and a return to the overview. Adjacent published editions appear as visual reading recommendations.

Markdown rendering preserves headings without blank lines, fenced code containing blank lines, ordered-list starts, quotations, tables and reference-style links/images. Contents anchors use stable section positions and heading indices, including when source IDs or heading text repeat. Headings inside code and isolated HTML inserts do not become reading chapters. Tables remain inspectable in keyboard-focusable scroll regions. Existing HTML sanitization and iframe sandbox boundaries remain intact.

Published relative image URLs resolve through the existing publication image validator. Image inspection offers zoom and a link to the original source. Viewer controls and figure serials sit outside the artwork; portrait covers and detailed illustrations are not cropped. Missing-image states use the supplied ZEN identity with an honest unavailable/text-edition label. Viewers share an idempotent scrolling lock, restore focus and release resources on close/unmount; arrow-key artwork navigation leaves zoomed images available for panning.

## Front page and archives

The current edition gains larger typography and direct links into its opening chapters. Recent editions use richer image-led cards. The edition archive supports gallery and list views while keeping the existing server-side search, year filter, canonical issue links and pagination. The visual archive retains article-derived extraction, global classification, polling, manual refresh, pagination and source-issue attribution. Its figure labels no longer cover the image.

## Wider site

A shared, server-rendered ZEN directory gives the homepage, company/ecosystem chapters, service guides, Programs, Public Work, Gallery, the dossier, Contact, Partners, Start, Constitution, Pioneer story, Compute Intelligence, policy pages and standard managed/published pages a consistent visual finish. It connects company origins and delivery, the ecosystem, learning pathways, the public record, ZEN Weekly, Contact and Arsenal. Full-canvas/no-chrome managed documents retain their original presentation.

Official logo assets, original evidence, existing company claims, program availability, protected curriculum links and service-intake boundaries are preserved. This is a presentation and reading-experience update; no new commercial outcomes, enrollment counts, articles or production capabilities are asserted.

## Verification

The production build, TypeScript check, whitespace check and all 101 repository tests passed. Existing homepage, public-page and Compute stylesheet budgets remain unchanged and pass. Tests exercise public navigation, canonical/publication visibility, hostile or private content rejection, extracted article media, new Markdown cases, unique and complete contents anchors, exact logo masters, measured article progress, shared viewer cleanup, intake persistence and owner-only access.

Browser QA exercised article section navigation, active reading location, font-size changes, 150% cover/photo zoom, keyboard dismissal, focus restoration, original-image links, clipboard fallback and gallery/list switching. Narrow layout snapshots at 390/768 pixels check article openings, reading content and archive layouts. Scroll widths match content widths (375/375 and 753/753), and phone toolbar buttons measure at least 44 pixels high. Reading anchors clear the sticky toolbar; announcement offsets apply when an announcement actually exists.

The live upstream Weekly service could not be verified locally because hosted runtime values are masked. Visual QA used a clearly labeled temporary design-review page with existing ZEN company content and artwork; public-record fixtures test the actual article/archive renderer. The review route and temporary HTML snapshots are removed, and the production Worker returns 404 for the review route. No sample edition is published or shipped. Safari, a complete screen-reader audit and browser print-output inspection were not performed.

`zen-weekly-editorial-preview-20261025.jpg` shows the article-layout review. Existing hosted Compute launch and integration requirements are unchanged.
