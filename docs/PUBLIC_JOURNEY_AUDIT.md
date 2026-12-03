# Public journey review — 2026-09-13

This review covers the ZEN gateway's public navigation, offer descriptions, handoffs, and recovery paths. It is not certification of Arsenal checkout, authenticated execution, partner agreement signing, or payouts.

## Source of availability decisions

- Current `Bluenot3/arena-x` `App.tsx`, `AgentDetailPage.tsx`, and `BusinessSpaceNewPage.tsx` confirm Agent creation and Business Space creation routes. Business Space creation depends on account/plan access. Preserve these working handoffs.
- Current `services/programBridge.ts` identifies Pioneer and Vanguard as available programs, Vanguard as adult AI literacy, and Homeschool/T3 as staged offerings. Public program links continue to Arsenal for current access details; staged formats lead to inquiries.
- Current `PartnerEnrollmentPage.tsx` supports interest submission after sign-in and separates interest from agreement execution. The connected AAX database had one commercial agreement template in draft/needs-review state. No template was changed. ZEN describes applications for review and makes signing conditional on approved published terms.
- Pricing and Marketplace are inside Arsenal's protected shell. Login links now preserve their destinations; Operator tools use the canonical `/flex-os` route.

## Gateway changes

- Added `/contact` with allowlisted topics and a visible email address. It explicitly opens the visitor's email app; it does not pretend a form was submitted.
- Older `/start?intent=programs&program=…` links preserve known program context. Unknown program inquiries go to `/programs`.
- Empty Public Work categories link to the existing dossier, gallery, and publication archive. Content-service failures no longer crash the collection page.
- Added useful 404/error recovery, archive retry/help links, and navigation for retired Wix posts while retaining 404/410 semantics.
- Home links account for hidden sections, and `/whyzen` resolves to the current team section.
- Replaced the missing partner background URL with an existing crest asset.
- Aligned visible program descriptions, metadata, and AI-readable summaries.

## Verification

`tests/public-journeys.test.mjs` follows local public anchors and downloads, checks program inquiry context and old links, exercises missing/retired/empty/content-disconnected states, and verifies partner review wording. Existing rendered-page, protected-program containment, managed-component, and publication tests remain in use.

No applications, messages, purchases, account creation, or financial transactions were submitted during this review. External destinations can change; authenticated product behavior remains owned by Arsenal.
