# Optical motion finish — 27 September 2026

Preserves existing page structure, labels, content, assets, and links. No new animation dependency, image download, canvas, WebGL, or continuous JavaScript render loop.

- Counter-rotating instrument highlights and fine lathe engraving surround stationary labels. Gold and teal instruments use distinct timing.
- Local transform/opacity light sweeps give the existing plates a reflective finish.
- Fine-pointer desktop input gently tilts only four instruments, with a 3.5-degree maximum. Updates are requestAnimationFrame-coalesced; leave, cancel, blur, resize, scroll, and preference changes reset the surface. Touch and reduced-motion input do not enable tilt.
- Reveals use shorter travel and at most 195ms of sibling staggering. Delay ends after the reveal's opacity transition; content remains readable before JavaScript.
- The existing desktop connector uses a narrow translating light trace, not layout animation.
- Currency rails and issuance linework now join viewport/hidden-page animation pausing.
- Large backgrounds remain still. The full hero seal no longer pulses through filters; animated thread background painting and its moving-top lens are removed. Fine engraving stays still on phones; local highlight animation remains.
- Existing reduced-motion preferences suppress animation and tilt. Decorative layers cannot intercept clicks or taps.

Validation: production build plus the existing public-page, navigation, asset-budget, content-boundary and SVG-ID checks. Browser visual/performance measurement was unavailable in this session; no frame-rate claim is made.
# Follow-up: make the finish visible at first glance

The initial pass was too restrained. The follow-up adds engraved vector linework and asymmetric, counter-rotating light arcs to the existing hero seal. The hero starts with its visible motion state in the server-rendered HTML; the existing observer still pauses it offscreen. Teal and gold diagram arcs now use clearer contrast and 16–30 second rotations, with phased highlights visible immediately. The desktop diagram connector carries a stronger light trace every 4.8 seconds.

The layout, copy, links, logo, and stationary ring labels remain intact. All added decoration uses SVG/CSS; no image downloads, animation packages, or continuous JavaScript loops were added. Reduced-motion settings still stop motion, and the stronger static engraving remains visible. Browser animation and frame-rate measurements were unavailable in this environment; validation uses the production build and existing rendered-page, containment, and journey checks.
