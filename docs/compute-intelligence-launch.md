# ZEN Compute Intelligence — draft implementation and launch handoff

Status: implemented and tested locally; saved draft only. Do not deploy, publish to production, change DNS, enable checkout, or charge customers without explicit authorization.

## Public experience

- Route: `/compute-intelligence`; partnership entry: `/compute-intelligence?service=partnership#assessment`.
- Navigation: Build / Smart Business Solutions ledger link and a restrained band below the homepage business solution. The four existing ecosystem pathways remain intact.
- Two service explanations, bounded paid diagnostic with inquiry pricing, all ten assessment categories and all ten infrastructure service areas, deliverables, conceptual animated operating model, illustrative economics explorer, four-step conditional intake, and protected receipt register.
- The calculator uses monthly spend × illustrative percentage. Annual output is monthly improvement × 12; horizon output is monthly improvement × selected months. Inputs are examples, not verified savings or quotations. Only explicitly attached non-sensitive example assumptions enter the inquiry.
- Profile: name, business email, company, website, organization type, responsibility; optional phone and region. Eight objectives select cost, infrastructure, and/or partnership qualification. Cost questions capture spending range, provider, challenge, production status, timeline. Infrastructure questions capture asset, operational status, general location, bottleneck, relationship, outcome. Partner questions capture category, expertise, region, offering, optional commercial context, preferred relationship. Final brief includes contact method, consultation preference, required contact consent and separate optional marketing consent.
- No inventory, savings guarantees, approved partners, customer outcomes, public price, purchase, brokerage commitment, booking, or contract is fabricated.

## Exact persistence and receipt boundary

Native Sites D1 binding: `DB`, declared in `.openai/hosting.json`.

| Table | Purpose |
| --- | --- |
| `compute_inquiries` | Durable normalized lead, contact and company data, qualification, brief, example assumptions, consent version/time, category, status, heuristic priority, follow-up, Arsenal and notification statuses, test marker |
| `compute_notification_outbox` | One internal and one acknowledgment item per inquiry; attempt count, provider receipt, failure state |
| `compute_intake_challenges` | Short-lived visitor-bound anti-spam nonce; no raw IP stored |
| `compute_rate_buckets` | Durable short-lived challenge/submission rate limits keyed by a hash |

Migration: `drizzle/0000_gigantic_machine_man.sql`. It is schema-only. It was applied to the LOCAL preview database. Hosted D1 provisioning and migration are **UNVERIFIED** and do not happen when merely saving a version.

`POST /api/compute-intelligence/inquiries` validates server-side, enforces same-origin JSON, a 20 KB body limit, a honeypot, a minimum-age/expiring challenge, durable rate limits and idempotency. Lead and outbox insert in one D1 transaction. Concurrent identical payloads within 30 minutes share a receipt, even with different client keys. Reusing a client key for different data returns conflict. A persisted row is read back before the API returns a receipt. A storage failure never issues a success confirmation. No intake contents are logged or put in analytics.

The receipt is `ZCI-<year>-<12 hex characters>`. The default status is `Received`; lifecycle vocabulary: Received, Under review, Qualified, Discovery requested, Assessment proposed, Customer, Closed. Priority is expressly an internal heuristic based on disclosed spend and workload status, not proof of intent. This small register is a receipt and handoff boundary, not a replacement CRM. Status progression belongs in an approved Arsenal workflow.

## Private access

Register: `/compute-intelligence/inquiries`. Data API: `GET /api/compute-intelligence/inquiries`; authorized export: `?format=json`. Latest 100 records; test records are hidden unless `tests=1` is selected. API responses use `Cache-Control: no-store`.

The existing dispatch-owned Sign in with ChatGPT helper establishes identity. The server then checks the stable, Site-scoped `oai-authenticated-user-id` against `COMPUTE_OWNER_USER_IDS`. It never authorizes by email, name, client state, or a URL parameter. Anonymous requests receive 401, an unconfigured owner allowlist fails closed with 503, and other identities receive 403. Private rows are never server-rendered into public HTML.

Before launch, obtain the actual owner/operator ID from this Site's trusted identity context and configure an explicit allowlist. Do not use a cross-Site Arsenal ID, account ID, email, or the disposable preview test identity. The production owner sign-in and allowlist readback are **UNVERIFIED**.

## Runtime configuration and availability

Hosted Compute settings must be configured as Sites runtime environment variables, not committed files or build-time Vite variables. Production artifacts omit all local Compute settings.

| Setting | Requirement |
| --- | --- |
| `COMPUTE_OWNER_USER_IDS` | Required before collecting production inquiries; comma-separated stable Site user IDs for approved operators |
| `COMPUTE_INTAKE_ENABLED` | Defaults closed and requires a nonempty owner allowlist; set to `true` only after approved publication, hosted storage verification and owner readback |
| `COMPUTE_NOTIFICATIONS_ENABLED` | Keep absent/false until approved email setup and controlled hosted verification |
| `RESEND_API_KEY` | Optional server-only key for the existing provider; never placed in browser code |
| `COMPUTE_NOTIFICATION_FROM` | Optional verified/approved sender identity |
| `COMPUTE_NOTIFY_TO` | Optional approved internal recipient |

The local managed preview host automatically marks every submission `is_test=1` and suppresses email even when notification settings are supplied. Unit tests use an isolated temporary SQLite file; these are never commercial leads. The preview test identity is ignored local development configuration and is absent from the deployment artifact.

## Notifications: actual state

No email has been sent by this implementation, no sender has been verified, no recipient or DNS record has been configured, and hosted delivery remains **UNVERIFIED**.

The optional server adapter is implemented for Resend, already present in the broader ecosystem. It requires all four notification settings and a non-test inquiry. After storage, Worker `waitUntil` processes the durable two-item outbox. Each channel is claimed atomically and uses a stable provider idempotency key. A successful HTTP response with an actual provider ID is recorded as `provider_accepted`, which is not a claim of inbox delivery. Rejections and missing provider IDs are recorded as `failed`; no config is `not_configured`; all local tests are `test_suppressed`.

An authorized same-origin `POST /api/compute-intelligence/retry-notifications` with `{ "reference": "<stored receipt>" }` retries the existing outbox. It never creates another inquiry. Stale in-flight attempts can be reclaimed after 15 minutes. Failed or ambiguous attempts older than the conservative 23-hour retry window become `needs_review`, avoiding automatic replay after provider idempotency expires. There is no scheduled sweeper or delivery-webhook integration; no unattended production follow-up is claimed. Confirm provider acceptance and final delivery independently during launch testing.

## Arsenal: verified discovery and pending connection

Read-only inspection identified existing infrastructure in `Bluenot3/arena-x`:

- `public.contact_submissions` stores basic name/email/message and optional phone/event context. Its anonymous insert policy is not a verified general, authenticated, idempotent lead-ingest contract.
- Existing program-interest admin views filter program event types and would not automatically list Compute leads.
- Agent-scoped LeadCapture and partner affiliate/wallet enrollment are distinct workflows; they were not reused for this program.
- The existing Resend wrapper requires server credentials; it does not establish an approved Compute sender or notification template.

No Arsenal credentials, RLS policies, financial systems, Business Spaces, billing, or authentication were changed. Every stored inquiry has `arsenal_sync_status=pending`. There is no cross-site synchronization claim.

Implementation-ready handoff contract for a future approved server-to-server connection:

1. Agree on an authenticated Arsenal ingestion endpoint, approved operator/service identity, and an owner-visible destination before enabling a connection.
2. Use the Sites inquiry UUID as the immutable external idempotency key; include the human reference, timestamp, source page, service category, normalized profile, selected objectives, relevant qualification, partner branch, brief, consent version/time and optional example assumptions.
3. Preserve `is_test`; never turn draft tests into business leads. Carry priority as a disclosed internal heuristic only. Do not subscribe someone to marketing merely because contact consent is true.
4. Require a durable Arsenal record ID and owner readback before changing the synchronization status to synced. Keep failures retryable with a stable idempotency key. Do not clear the Sites record or silently fall back to anonymous public insertion.
5. Let approved Arsenal workflows own qualification, discovery, proposals and status progression. Financial quotes, contracts, procurement and introductions require human approval.

The protected JSON export supports a reviewed manual handoff while this contract remains pending. It is not automatic synchronization.

## QA evidence and limits

- Final checks passed: TypeScript, production build, source whitespace checks, and all 89 repository tests. The production artifact contains no preview owner ID, local Compute settings, or temporary responsive QA pages.
- Handler tests execute the actual SQL against a durable SQLite database and reopen it after a receipt. Tests cover conditional validation, economics edge cases, successful readback, atomic rollback, concurrent duplicates, changed-data conflicts, invalid/oversized bodies, origin checks, honeypot, challenge timing/expiry/visitor binding, rate limits, anonymous/other/allowed owner access and test filtering.
- Provider adapter tests use a fake transport only: suppression, acceptance receipts, duplicate suppression, failures and expired safe-retry windows. They send no email.
- Live managed preview: assessment and infrastructure/partner branches tested; mandatory errors and step focus inspected; calculator example $15,000 × 20% = $3,000 monthly / $36,000 annual / $18,000 across 6 months; example carried into the brief; optional marketing left unchecked. Actual preview D1 submission returned `ZCI-2026-1875CBC31904`, then was independently read through local Wrangler with `is_test=1`, `test_suppressed`, `Received`, `pending` Arsenal sync.
- Live failure test: an expired LOCAL test challenge produced an error, preserved the profile/qualification/consent, and renewed the form session without issuing a receipt. Retry succeeded with receipt `ZCI-2026-5DAF0254B763` and no email send.
- Desktop interactive browser QA uses Chrome. Static server-rendered layout snapshots are checked in 390-pixel phone and 768-pixel tablet frames, including form controls and conceptual graphics. They fit without horizontal overflow. This is iPhone-sized layout testing, not execution in Safari; Safari remains **UNVERIFIED**. Temporary QA pages are removed before saving.
- Form inputs have labels, required/error associations, visible focus, progress semantics, keyboard access, pending-state disabling, live error/success feedback and separate consent controls. Step changes move focus to the new heading. Phone inputs use 16px text. Animation pauses offscreen/when hidden and has a reduced-motion static rendering. No full screen-reader audit or physical-device test has been performed.
- Metadata includes a truthful Service description and the production canonical, but the new route is intentionally `noindex` in the draft and not added to the sitemap until launch approval. No fake Offer or price structured data.

## Production readiness and approvals

Draft implementation is reviewable. It is not production-launched. Before launch:

1. Approve publication, service availability, actual delivery capability/scope, inquiry-based commercial terms, and privacy/retention handling. Public pricing and checkout remain unapproved and inactive.
2. Provision/migrate hosted D1 through the normal Sites deployment workflow only after publication authorization; verify a marked test record and authorized owner readback in the hosted environment.
3. Configure the actual owner allowlist. Verify anonymous and unauthorized denial on the hosted domain.
4. If desired, authorize and configure transactional email, then verify sender, approved internal recipient, acknowledgment, provider receipt and failure/retry behavior. No DNS change is authorized by this draft.
5. If automatic Arsenal handoff is required, approve and verify its secure ingestion contract and owner destination. Until then, the explicit pending status and protected export are the handoff path.
6. Approve removing the program-preview marker/noindex and adding the route to the sitemap. Enable production intake only after the persistent destination and follow-up owner are verified.

No new paid dependency was added. No production publication, DNS changes, checkout activation, customer charges, financial-system changes, or external partner communication occurred.
