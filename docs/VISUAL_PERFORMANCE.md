# Visual and mobile performance refinements

The operating diagrams use resolution-independent SVG with engraved ticks, beveled edges, restrained highlights, and individual capability icons. Labels remain HTML inside their original responsive rings. Small screens retain all eight capabilities in one readable column, plus access to the complete destination map and primary action.

## Download and rendering changes

- Prebuilt WebP variants replace oversized display downloads across the site. Native `srcset` selects for viewport and pixel density; explicit image dimensions reserve space. Offscreen images load lazily.
- Original evidence downloads and social cards remain available. Regenerate display derivatives from the checkout with `node scripts/prepare-display-images.mjs` when an original changes.
- The 1,274,207-byte ZEN mark has 2,114-byte (128px) and 17,218-byte (512px) display variants. The 3,721,319-byte founding certificate has a 212,758-byte 960px variant. These are file sizes, not measured network timings.
- Static homepage content renders on the server. Navigation, contribution controls, and viewport effects retain their client behavior. The large homepage and image-component client chunks are no longer needed.
- Static vector engraving replaces a continuously redrawn full-screen canvas. Large background plates stay still. Local motion pauses outside the viewport and when the page is hidden; reduced-motion preferences suppress it.
- Mobile navigation has 44px or larger controls, safe-area spacing, a scrollable drawer, and closes after selecting a destination. Small inputs use at least 16px text.

## Verification

Production build and server-rendered route tests cover public navigation, admin-managed content, program access boundaries, and recovery routes. Image regression checks cover responsive attributes, unique SVG IDs/anchors, dimensions, lazy loading, and download budgets.

This pass does not establish browser Core Web Vitals or guarantee zero latency. Standalone TypeScript checking still reports existing errors in untouched Weekly publication and Worker binding types; the production build succeeds.
