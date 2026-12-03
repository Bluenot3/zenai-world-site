# Design QA — Partner Command sovereign crest

- reference evidence: `C:\Users\AlexT\.codex\codex-remote-attachments\01a01b4e-0644-7791-ae4e-99e571dd1c7c\7D246A41-BD7A-44D5-9AA0-3451BB4D34E2\1-Photo-1.jpg`
- implementation evidence: `https://www.zenai.world/partners` (Sites version 33, commit `12f331ee2a60ab54c6d2dac91153cb9c6223398f`)
- viewport(s): mobile `393 × 852` CSS px at `1.5` DPR; desktop `1280 × 720` CSS px at `1.5` DPR
- states: default hero state; live commission estimator at `$50,000` and `7.5%`; header, crest, and control rail visible across mobile and desktop
- visual match notes: the existing treasury hologram composition, spacing, typography, eagle crest, calculator, and signature rule remain intact. The broken optimized center image is replaced by the real direct ZEN mark, centered inside the sovereign medallion at a larger scale with gold/teal rings. The same direct-asset treatment restores the header and supporting ZEN marks.
- interaction notes: the crest uses restrained float, luminance, ring, and glint keyframes; the existing `prefers-reduced-motion: reduce` override collapses all partner-page animation durations and iteration counts.
- asset verification: every visible `/zen-mark.png` instance completed with non-zero natural dimensions; center and header sources resolve directly from `https://www.zenai.world/zen-mark.png`; no console errors were recorded.
- responsive verification: no horizontal overflow at the tested mobile or desktop viewport; the center mark remains fully contained by the eagle medallion and does not cover the `SOVEREIGN` banner or estimator heading.
- severity summary: P0 `0`; P1 `0`; P2 `0`
- remaining differences: the reference screenshot includes iOS browser chrome, while automated implementation captures use the site viewport only. No requested page-level differences remain.
- final result: passed

---

# Sovereign Contribution Design QA

Final result: **passed**

## Source and implementation

- Source reference: `C:\Users\AlexT\.codex\codex-remote-attachments\01a03b57-0516-79b1-8f71-4940b9502924\0CE31436-624F-4D8C-B08C-F01AA8E82B0D\1-Photo-1.jpg`
- Implementation: `app/sovereign-contribution.tsx` and `app/sovereign-contribution.module.css`
- Full comparison: `..\design-comparison-full.png`
- Focused instrument comparison: `..\design-comparison-focus.png`
- Reference capture: 589 x 1280 pixels, mobile browser state
- Implementation capture: 567 x 1230 pixels from a 590 x 1280 CSS viewport; the in-app browser capture excludes its outer browser chrome
- Display density: in-app browser default desktop density, compact viewport capability

## Visual comparison

The source and implementation were inspected together in both the full-view and focused comparison images. The implementation preserves the reference's defining visual system: cream treasury paper, fine guilloche geometry, vertical holographic security thread, gold sovereign eagle crest, deep-teal instrument panel, engraved serif display type, microprint, gold/teal security accents, and compact official controls.

The contribution instrument intentionally changes the information architecture from a commission estimator to a Solana payment surface. The QR plate, full recipient address, mainnet status, amount presets, wallet action, and Explorer verification remain inside the same official-instrument grammar rather than introducing a generic cryptocurrency widget.

## Responsive and interaction checks

- Mobile: 590 x 1280 CSS viewport checked against the supplied mobile reference.
- Desktop: 1910 x 1075 CSS viewport checked for the two-column purpose and treasury layout.
- Amount presets update the SOL request.
- The choose-in-wallet state removes the amount parameter.
- Custom decimal amounts update both the wallet URI and QR payload.
- Copy confirmation works, with a manual-selection fallback when clipboard access is blocked.
- The Explorer link exposes the complete recipient address for independent confirmation.

## Severity review

- P0 blockers: none.
- P1 high-impact issues: none.
- P2 visible quality issues: none after the final comparison pass.

The implementation is ready for local review. Publishing remains intentionally gated on explicit approval.
