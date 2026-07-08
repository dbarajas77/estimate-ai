# AI OFFICE — DECISION LOG

**Purpose:** Authoritative rulings that resolve the contradictions and open questions found during RECON. **When any handoff doc conflicts with a decision recorded here, THIS FILE WINS.** Kept numbered + dated so rulings survive context resets.

**Tiebreaker baseline (unchanged):** Spec wins on behavior · Image wins on look · Blueprint wins on structure. The decisions below sit *above* that baseline where they say so (e.g. D1 overrides the Master Spec on visuals).

**How to use:** Before any BUILD task, read this file. Each decision lists what it affects and what must change in the source docs when those surfaces are built. The source docs (`AI_OFFICE_MASTER_SPEC.md`, the render packs, the blueprint) are intentionally kept verbatim; corrections live here, not in-line, unless a decision explicitly says to edit a doc.

---

## D1 — Design system: "The Crew" supersedes Master Spec §2 (visuals only)
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** "The Crew" aesthetic entirely supersedes Master Spec §2 ("Paper & Iron") on visuals. Canonical tokens:
  - Colors: forest `#1E3A2E` (primary) · brass `#C89B5A` (accent) · bone `#F6F2EA` (background) · charcoal `#2B2B28` (text). Plus supporting Crew tokens from Blueprint §5 (white, line `#E6DFD2`, pine `#14231C`, approve `#2E7D4F`, flag `#C6362B`).
  - Type: **Roboto Slab** (display) · **Source Sans 3** (body) · **IBM Plex Mono** (data/prices).
- **Superseded:** Master Spec §2 color tokens (`--ink`, `--paper`, `--safety` orange `#F04E23`, `--carbon`, etc.) and its Barlow Condensed / Barlow type stack are **DEAD** for visuals.
- **Still governs:** Everything else in Master Spec (behavior, backend, schemas, module contracts, quotas, RLS, edge functions) remains authoritative.
- **Affects:** `tokens.css` (site + app), Tailwind config, every component and screen.

## D2 — Dark screens: `#14231C` everywhere
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** The dark capture/generating background is `#14231C` (pine) everywhere. Master Spec's `--carbon #101114` is **DEAD**.
- **Applies to:** `/capture` and `/generating` routes only (per `.cursor/rules/ai-office.mdc`).
- **Affects:** tokens, Screen 05 (Capture), Screen 06 (Generating), Screen 14 (Inspection capture).

## D3 — Components: shadcn banned; custom from tokens; Radix headless allowed for a11y only
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** No shadcn/ui. Build the Blueprint §5 component inventory custom, styled purely from tokens. **Exception:** headless **Radix** primitives are permitted *under* `BottomSheet` / dialog components for accessibility only — **zero shadcn styling**, no shadcn-generated components.
- **Supersedes:** Master Spec header + §8 mention of "shadcn/ui".
- **Affects:** `app/src/components/*`, BottomSheet (Screens 08, 09), Upgrade modal (Screen 13).

## D4 — Build phases: Blueprint §9 (0–9) governs
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** Blueprint §9 phases 0–9 are the governing build order. Master Spec §8 (Phases 1–6, day ranges) is a coarse overview only, not the plan of record.
- **Trigger convention:** work starts only when the operator says "BUILD Phase N".
- **Affects:** all build sequencing.

## D5 — Pricing copy: keep $24/mo + $190/yr; kill "2 months free"
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** Prices stay **$24/mo** and **$190/yr**. Remove the "2 months free" label **everywhere** and replace it with **"save $98 a year."** (Rationale: $24×12 = $288; $288 − $190 = $98.)
- **Apply when building, to:**
  - Master Spec **§4.10** (Upgrade Gate copy) — update wording.
  - App **Screen 13** (Upgrade / paywall) — annual-plan label.
  - Site **W3** (Pricing page) PRO card — annual-plan label.
- **Affects:** any surface showing the annual price.

## D6 — PDF rendering: HTML-to-PDF via headless Chromium (NOT @react-pdf/renderer)
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** `render-pdf` Edge Function renders the **exact same HTML as `DocShell`** to PDF using **headless Chromium** — **Gotenberg** (container) or **Browserless** (API). Do **not** use `@react-pdf/renderer`.
- **Rationale:** the WYSIWYG promise requires one template shared by preview and PDF; react-pdf would force a second, divergent template.
- **Supersedes:** the "puppeteer OR @react-pdf/renderer" option in Master Spec §6.4.
- **Affects:** `supabase/functions/render-pdf/`, `DocShell` template must be render-target for both preview and PDF.

## D7 — Render filenames: web pages unpadded, app screens zero-padded
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** In `docs/renders/`, web pages use **no zero-padding** (`W1-…` through `W9-…`); app screens are **zero-padded** (`01-…` through `15-…`).
- **Examples:** `W1-homepage.png`, `W7-contact.png`, `04-home.png`, `07-document.png`.
- **Affects:** naming of all files dropped into `docs/renders/`.

## D8 — Onboarding steps 2 & 4: build from Master Spec §4.2 (no renders)
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** No renders will exist for onboarding steps 2 (Contact & Legal) and 4 (Voice of the company). Build them from **Master Spec §4.2** using the established components and tokens. Steps 1 & 3 renders (Screens 02, 03) set the visual language to follow.
- **Affects:** `screens/Onboarding` (4-step wizard).

## D9 — Renders delivery: PNGs come later; don't block Phases 0–1
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** RECON approval
- **Ruling:** Approved PNGs will be dropped directly into `docs/renders/` by the operator. Do **not** block Phase 0 (Scaffold) or Phase 1 (Components) on them. **Renders are required before Phase 2 sign-off**, not before Phases 0–1.
- **Current state (2026-07-07):** 7 marketing renders (W1–W7) reviewed as inline chat references only; none persisted as files yet. W8, W9 and app Screens 01–15 have no render. `docs/renders/` holds only `.gitkeep`.
- **Affects:** Phase 2 sign-off gate.

## D10 — Status tints: bake computed hexes into tokens as named tokens
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** Phase 1 review
- **Ruling:** The `color-mix`-derived status/selection tints are approved. Bake the **computed hex results** into `tokens.css` as named tokens (e.g. `--color-approve-tint`, `--color-flag-tint`, brass "sent" tint, etc.) so the marketing site (`site/css/tokens.css`, Phase 8) can consume **identical hexes** without duplicating `color-mix` logic.
- **Computed values (sRGB mix over white):** brass/sent `#F6EFE5` · approve/paid/accepted `#E2EDE6` · flag/overdue `#F8E7E6` · steel/draft `#ECECEA` · forest `#E9EBEA`.
- **Affects:** `app/src/styles/tokens.css` (and the future `site/css/tokens.css`).

## D11 — DocShell logo: accept a `logoSrc` prop, TreePine fallback
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** Phase 1 review
- **Ruling:** The `TreePine` emblem is a **demo-company placeholder only**. Real logos come from `company_profiles.logo_url` in Phase 3. `DocShell` must already accept a `logoSrc?` prop and render it when present, falling back to `TreePine` when absent/empty.
- **Affects:** `app/src/components/DocShell.tsx` now; wired to live `logo_url` in Phase 3.

## D12 — Phase 2 visual gate rulings (judgment calls 1–9)
- **Date:** 2026-07-07 · **Status:** FINAL · **Origin:** Phase 2 visual gate review
- **Ruling (approved as-is):**
  1. Scope items 1, 2, 4, 6, 8, 9 — correct for Phase 2; no change.
  2. `/upgrade` stays a **full-screen route** (not a portal overlay). **✕ must return to the exact previous location** via router location state (`navigate(-1)` or equivalent) — **never** hard-route to `/home`.
  3. Dev frame `max-w-[430px]` is fine; layout must remain **fluid and correct at 390px** with nothing clipping before Phase 3.
  4. **Generating failure state is in scope for Phase 2** (Master Spec §4.5): pure UI — headline "Couldn't build that one.", error detail, **"Try again"** and **"Edit transcript"** buttons; **"Edit transcript"** routes to `/capture/:module` with transcript intact via location state. Build behind the same **dev toggle pattern** as Home empty-state. Failure UX is product surface, not backend garnish.
- **Affects:** `screens/Generating.tsx`, `screens/Capture.tsx` (transcript round-trip), `screens/Upgrade.tsx` (✕ dismiss), `App.tsx` frame width QA at 390px.

## D13 — Phase 4 judgment calls (ESTIMATE core loop)
- **Date:** 2026-07-08 · **Status:** FINAL · **Origin:** Phase 4 review (accepted pending operator phone test)
- **Ruling:** All Phase 4 judgment calls (1–12) approved as implemented. Notable confirm:
  - **#11 — User-saved line item clears `estimated`:** When the contractor saves a line item in the editor sheet, set `estimated: false`. The dotted-brass underline and "AI estimate — verify" tag disappear — that is the **verify-and-confirm** behavior Master Spec §5 universal rules intend. A human-owned number is no longer flagged.
- **Other approved calls (summary):** Estimate-only scope in Phase 4 · `claude-sonnet-4-6` · shared `estimate-math.ts` + duplicated zod in app/edge · 402 at free quota 3/mo · `usage_events` via service role · estimate # from `next_invoice_number` without increment until invoice module · Web Speech with type fallback · `localStorage` capture draft (not Zustand) · Send/PDF/touch-up remain stubs · `?dev=failure` on `/generating` in DEV only · operator deploys `generate-document` via CLI · secret name `ANTHROPIC_API_KEY`.
- **Affects:** `supabase/functions/generate-document/`, `shared/estimate-math.ts`, `screens/Capture.tsx`, `screens/Generating.tsx`, `screens/Document.tsx`, `screens/Home.tsx`, `screens/History.tsx`.

---

## D14 — Phase 5 step 1 judgment calls (INVOICE module)
- **Date:** 2026-07-08 · **Status:** FINAL · **Origin:** Phase 5 step 1 build
- **Ruling:** Invoice module ships with the following judgment calls:
  1. **Shared counter:** `company_profiles.next_invoice_number` is the single sequence. Estimates display `ESTIMATE #N` without incrementing (D13). Invoices call `claim_next_invoice_number()` which atomically returns N and sets the counter to N+1.
  2. **Number consumed on successful AI parse:** The invoice number is claimed after zod validation passes, before the `documents` insert. A failed insert after claim skips that number — acceptable for v1; no rollback.
  3. **Invoice-only capture flow:** Same Capture → Generating → Document pipeline as estimates. Invoice has a single **Invoice** tab (no Scope/Email bundle). Send/PDF/Copy remain stubs until Phase 5 steps 4–5.
  4. **Generating copy:** Invoice uses its own progress steps ("Calculating totals", "Formatting your invoice"); estimates keep the Phase 4 steps.
  5. **Deposit / due terms:** Set by AI from transcript + company profile. No inline deposit editor in v1 — line items remain editable; deposit recalculates on save only if content JSON is patched server-side (client `recalculateInvoiceContent` preserves `deposit_received`).
  6. **job_summary:** Rendered above line items on the invoice DocShell when present.
  7. **Create from estimate:** Deferred — not in step 1 scope (requires accepted-estimate status workflow).
  8. **Deploy:** Operator applies migration `002_claim_invoice_number.sql`, then deploys `generate-document` (CLI multi-file or regenerated `dashboard-index.ts` single-file bundle). Secret: `ANTHROPIC_API_KEY`.
- **Affects:** `supabase/functions/generate-document/`, `supabase/migrations/002_claim_invoice_number.sql`, `screens/{Capture,Generating,Document}.tsx`, `app/src/lib/schemas/invoice.ts`, `scripts/build-dashboard-bundle.cjs`.

---

*Decision log — 14 rulings recorded. Append new rulings below with the next Dn number; never renumber or edit a prior ruling in place — supersede it with a new dated entry.*
