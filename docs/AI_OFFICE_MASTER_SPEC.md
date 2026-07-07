# AI OFFICE — MASTER BUILD SPEC v1.0
### Complete Frontend + Backend Handoff Document
Stack: Lovable (React + Vite + Tailwind + shadcn/ui) · Supabase (Postgres, Auth, Edge Functions, Storage) · Anthropic Claude API · Stripe

---

# 1. PRODUCT DEFINITION

**One sentence:** A contractor opens the app, taps a document type, talks for 20 seconds, and gets a professional, branded, send-ready document.

**Anti-scope (hard rules — do NOT build):** No CRM. No accounting. No payroll. No project management. No scheduling. No customer database beyond what a single document needs. Every feature request gets tested against: "Does this help someone finish a document in under 2 minutes?" If no, it doesn't ship.

**Primary user:** Solo tradesperson or small crew owner (plumber, electrician, fence, roofing, painting, handyman). On a phone. Often in a truck. Dirty hands, bright sunlight, 30 seconds of patience.

**Design consequences of that user:**
- Minimum tap target 56px. Primary actions 64px+.
- Voice-first, typing-second on every input.
- High contrast, large type, works in direct sunlight.
- Zero learning curve. No tutorial should ever be necessary.
- Every generated document must look like a real company produced it, not an AI.

---

# 2. DESIGN SYSTEM — "PAPER & IRON"

The product makes paperwork. The aesthetic is the paperwork itself: warm document paper, ink, one high-vis safety accent. Industrial signage typography. It should feel like a well-organized jobsite clipboard, not a SaaS dashboard.

## 2.1 Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--ink` | #191B20 | Primary text, headers, dark surfaces |
| `--ink-soft` | #3A3E47 | Secondary dark surfaces, pressed states |
| `--paper` | #FAF7F1 | App background (warm document white) |
| `--paper-raised` | #FFFFFF | Cards, sheets, document previews |
| `--steel` | #6A7180 | Secondary text, captions, placeholders |
| `--line` | #E5E0D5 | Hairline borders, dividers |
| `--safety` | #F04E23 | Primary accent — CTAs, recording state, active elements (high-vis orange) |
| `--safety-press` | #D13E16 | Pressed/hover state of safety |
| `--safety-tint` | #FDEDE7 | Selected backgrounds, badges |
| `--approve` | #2E7D4F | Success, "Sent", paid status |
| `--approve-tint` | #E7F2EC | Success backgrounds |
| `--flag` | #C6362B | Errors, destructive, overdue |
| `--flag-tint` | #FBEAE8 | Error backgrounds |
| `--carbon` | #101114 | Voice capture screen background (full-bleed dark) |

Rules: `--safety` is spent ONLY on the current primary action and recording states — never on decoration, icons at rest, or more than one element per screen. Dark surfaces (`--ink`, `--carbon`) appear only on the voice capture screen and the bottom action bar of the document viewer.

## 2.2 Typography

| Role | Face | Weights | Usage |
|---|---|---|---|
| Display | **Barlow Condensed** | 600, 700 | Screen titles, module card labels, document type headers. All-caps with +2% letter-spacing for labels. |
| Body | **Barlow** | 400, 500, 600 | Everything else: paragraphs, buttons, inputs |
| Data | **IBM Plex Mono** | 400, 500 | Prices, quantities, totals, invoice numbers, dates inside documents. `font-variant-numeric: tabular-nums` |

Google Fonts imports. Type scale (px): 13 caption · 15 body · 17 body-lg / buttons · 22 section title · 28 screen title · 40 display (home greeting, totals).

Generated PDF documents use a separate print stack: Georgia/serif headers + Helvetica/Arial body — documents should look like traditional business paper, NOT like the app.

## 2.3 Spacing, Radius, Elevation

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48. Screen gutter: 16px mobile, 24px ≥768px.
- Radius: 10px inputs/buttons, 14px cards, 20px sheets/modals, full round for mic button.
- Elevation: cards `0 1px 3px rgba(25,27,32,.08)`; sheets/modals `0 12px 40px rgba(25,27,32,.18)`; no other shadows.
- Borders: 1px `--line` on all cards (paper look = edges, not shadows).

## 2.4 Iconography & Motion

- Icons: lucide-react, 1.75px stroke, 22px default, 28px in module cards.
- Motion: 150ms ease-out for taps, 250ms for sheets. One signature animation: the **waveform on the voice screen** (live amplitude bars in `--safety` on `--carbon`) and the **document "print-in"** — generated document slides up 12px + fades in with a subtle top-edge progress line, like paper leaving a printer. Respect `prefers-reduced-motion` (fade only).

## 2.5 Signature Element

**The Job Card grid.** Home screen modules are large clipboard-style cards: paper-white, 1px line border, icon top-left, all-caps Barlow Condensed label, and a thin 3px left rule in `--ink` that turns `--safety` on press. They read as tabs on a contractor's clipboard.

---

# 3. GLOBAL COMPONENTS

### 3.1 `<JobCard>` (home module button)
- Size: full-width grid cell, min-height 104px, 2-col grid on mobile, 4-col ≥768px.
- Contents: icon (28px, `--ink`), label (Barlow Condensed 700, 17px, all-caps, `--ink`), optional one-line sublabel (13px `--steel`).
- States: rest / pressed (bg `--safety-tint`, left rule `--safety`, scale .98) / disabled (40% opacity).

### 3.2 `<MicButton>`
- 88px circle, `--safety` bg, white mic icon 36px. Pressed: `--safety-press`, scale .95.
- Recording state: pulsing ring (2 expanding rings, 1.6s loop), icon becomes white square (stop).
- Always paired with caption below: "Tap and talk" / "Tap to stop".

### 3.3 `<PrimaryButton>` / `<SecondaryButton>` / `<GhostButton>`
- Primary: 56px height, `--safety` bg, white 17px/600 label, full-width default.
- Secondary: 56px, `--paper-raised` bg, 1px `--line`, `--ink` label.
- Ghost: text-only, `--steel`, used for "Skip", "Not now".
- Destructive variant: `--flag` bg.

### 3.4 `<AppInput>` family
- Text/textarea: 56px min height, `--paper-raised`, 1px `--line`, focus ring 2px `--safety`. Label above (13px, 600, `--steel`, all-caps). Every text input has a small mic icon on the right — tapping it dictates into that field (Web Speech API).
- Currency input: IBM Plex Mono, right-aligned, auto-formats `$1,234.56`.
- Phone/email inputs with correct `inputmode`.

### 3.5 `<BottomSheet>`
- Slides from bottom, 20px top radius, drag handle, scrims `rgba(16,17,20,.5)`. Used for: edit line item, send options, confirmations, pickers. Max height 88vh.

### 3.6 `<Toast>`
- Bottom-anchored above tab bar, `--ink` bg, white text, 3.5s, single line + optional action ("Undo"). Success prepends check icon in `--approve`.

### 3.7 `<DocShell>` (document preview)
- White page (`--paper-raised`), 14px radius, 1px `--line`, rendered at readable phone scale with real company header (logo, name, license #, contact), document title, meta row (number, date), body, totals block, footer terms. This is a live HTML render of the same template the PDF uses — WYSIWYG.

### 3.8 `<LineItemRow>`
- Description (editable text) · Qty · Unit · Unit price · Line total (mono). Swipe left → delete. Tap → BottomSheet editor. "+ Add item" ghost row at bottom.

### 3.9 `<StatusPill>`
- 24px pill: Draft (`--steel` tint) · Sent (`--safety-tint`/`--safety` text) · Accepted/Paid (`--approve-tint`) · Overdue (`--flag-tint`).

### 3.10 `<TabBar>` (global nav)
- 3 tabs only: **Home** (grid icon) · **History** (clock icon) · **Settings** (gear). 64px height, `--paper-raised`, top hairline. Active tab: `--ink` icon + label; inactive `--steel`. No badge counts, no clutter.

### 3.11 `<VoiceHintChips>`
- Horizontal scroll of example phrases on the capture screen ("Replace 50 ft of privacy fence…"), 13px, `--steel`, tap inserts as text draft.

### 3.12 `<UpgradeGate>`
- Full-screen sheet shown when free quota exhausted. Shows docs used (e.g., "3 of 3 free documents this month"), plan card, single CTA "Unlock unlimited — $24/mo", Stripe Payment Link out.

---

# 4. SCREEN-BY-SCREEN SPEC

## 4.0 Screen Map

```
Auth ─► Onboarding Wizard (first run only) ─► HOME
HOME ─► [Module tap] ─► VOICE CAPTURE ─► PROCESSING ─► DOCUMENT RESULT ─► SEND SHEET
HOME ─► Ask AI (chat)
TAB: HISTORY ─► Document Detail (same as Result, read/edit)
TAB: SETTINGS ─► Company Profile / Pricing Defaults / Document Settings / Subscription / Account
Any generation attempt over quota ─► UPGRADE GATE
```

## 4.1 Auth
- Supabase Auth. Email magic link + Google OAuth. One screen: logo, "Paperwork in two minutes." headline, email field, "Send sign-in link" primary button, "Continue with Google" secondary.
- No password flow in v1. Session persisted.

## 4.2 Onboarding Wizard — "Set up your company" (4 steps, ~90 seconds)
Progress dots top. Every field skippable except company name. All fields dictation-enabled.

**Step 1 — Identity:** Company name*, trade (select: Plumbing, Electrical, HVAC, Roofing, Fencing, Painting, Landscaping, General/Handyman, Other), logo upload (optional, crops square, stored in Supabase Storage `logos/` bucket).

**Step 2 — Contact & Legal:** Phone, email, service area (city/state), license # (optional), insured toggle.

**Step 3 — Money Defaults:** Hourly labor rate ($), material markup % (default 20), tax rate % (default 0), payment terms (select: Due on receipt / Net 15 / Net 30 / 50% deposit), accepted payment methods (chips: Cash, Check, Zelle, Venmo, Card).

**Step 4 — Voice of the company:** Warranty boilerplate (textarea, prefilled per trade), estimate validity days (default 30), preferred sign-off name.

Finish CTA: "Start making documents" → HOME. Writes one row to `company_profiles`.

## 4.3 HOME
- Header: small logo/avatar left, company name (Barlow Condensed), plan pill right ("Free · 2 left" or "Pro").
- Greeting line: "What do you need, {first_name}?" (28px).
- **Job Card grid (2×4):**
  1. 📄 PROPOSAL — "Win the job"
  2. 💰 ESTIMATE — "Price it fast"
  3. 📧 EMAIL — "Say it right"
  4. 📋 SCOPE OF WORK — "Define the job"
  5. 🧾 INVOICE — "Get paid"
  6. 📑 CONTRACT — "Protect yourself"
  7. 📸 INSPECTION REPORT — "Document it"
  8. 🤖 ASK AI — "Anything else"
- Below grid: "Recent" — last 3 documents as slim rows (icon, title, customer, StatusPill, date). Tap → Document Detail. Empty state: "Your documents will show up here. Tap a card to make your first one."

## 4.4 VOICE CAPTURE (per module)
- Full-bleed `--carbon` background. Close ✕ top-left. Module name top-center (Barlow Condensed, white).
- Center: `<MicButton>`. While recording: live waveform bars (Web Audio API analyser, `--safety`), elapsed timer (mono).
- Live transcript appears below waveform as the user speaks (interim results, white 17px, scrolling).
- `<VoiceHintChips>` with 3 module-specific example phrases (only before recording starts).
- Bottom: "Type instead" ghost button → swaps to a dark textarea with the same Continue flow.
- After stop: transcript becomes editable text block, two buttons: **"Build it"** (primary) / "Re-record" (ghost).
- Mic permission denied → inline card explaining + auto-fallback to type mode.
- **Optional details row (collapsed accordion "Add details"):** Customer name, phone, email, job address — feeds the document header; anything not provided renders as blank lines on the document (contractor fills by hand or edits later). Inspection Report module adds a photo picker here (up to 12 photos → Supabase Storage, referenced in report).

## 4.5 PROCESSING
- Same carbon screen. Waveform collapses into a single progress line. Status text rotates real steps: "Reading the job… Pricing materials… Writing the scope… Formatting your document…" Target ≤ 20s. 
- Failure state: "Couldn't build that one." + error detail + "Try again" / "Edit transcript" buttons. Never dead-ends.

## 4.6 DOCUMENT RESULT
- Header: back arrow, document title (editable inline), StatusPill "Draft".
- **Segmented tabs (when module produces a bundle):** for Estimate → `Estimate · Scope · Email`. Each tab renders in `<DocShell>`.
- Body: full WYSIWYG document. Every text region tap-to-edit in place (contentEditable-style controlled fields). Line items use `<LineItemRow>`; totals recalc live. "AI touch-up" ghost button on each section → BottomSheet with quick actions: "More formal", "Shorter", "Add detail", or free-form instruction (calls revise endpoint for that section only).
- Sticky bottom action bar (`--ink`): **Send** (primary, `--safety`) · **PDF** (icon) · **Copy** (icon) · **⋯** (Duplicate, Delete, Mark accepted/paid).
- **Send BottomSheet:** Email (opens prefilled compose via `mailto:` in v1; in-app send via Resend Edge Function in v1.1) · Text message (`sms:` with link) · Share sheet (native `navigator.share` with PDF) · Copy link (public read-only doc URL, tokenized).

## 4.7 HISTORY
- Search field (filters title/customer), filter chips: All · Estimates · Invoices · Proposals · Contracts · Reports · Emails.
- Grouped by month. Row: doc icon, title, customer, amount (mono, if applicable), StatusPill, date.
- Swipe actions: Duplicate / Delete (confirm sheet).
- Invoice rows show quick "Mark paid" on swipe right.

## 4.8 SETTINGS
Sections (each its own sub-screen, standard iOS-style list):
1. **Company Profile** — everything from onboarding, editable, logo replace.
2. **Pricing Defaults** — labor rate, markup, tax, terms, payment methods.
3. **Document Settings** — starting invoice number, estimate validity days, warranty text, contract clauses toggle list (see §5.6), accent color for PDFs (limited palette picker), footer tagline.
4. **Subscription** — plan status, usage meter, Manage billing (Stripe customer portal link), Upgrade.
5. **Account** — email, sign out, delete account (double confirm; calls delete Edge Function).
6. **Help** — one FAQ page + support mailto.

## 4.9 ASK AI (module 8)
- Simple chat UI: `--paper` bg, message bubbles (user: `--ink` bg white text; AI: `--paper-raised` card). Mic button in composer (voice-first here too).
- System-prompted as a jobsite office assistant: pricing sanity checks, "what should I say to this customer", code/permit general questions (with disclaimer), draft anything freeform.
- "Turn this into a document" action on AI answers → routes content into the matching module generator.
- Chat history persisted per user in `ai_chats` table. Each user message counts a fraction (5 messages = 1 doc credit on free plan; unlimited on Pro).

## 4.10 UPGRADE GATE
- Triggers when free quota (3 docs/month) is exhausted, or on locked features (in-app email send, custom PDF color).
- Content: usage meter, value bullets ("Unlimited documents", "Send from the app", "Your logo on everything", "Priority generation"), price card $24/mo or $190/yr (2 months free), CTA → Stripe Checkout. Restore purchases via Stripe customer portal.


---

# 5. THE 8 MODULES — INPUT → AI → OUTPUT SPEC

Every generator module follows the same contract:
```
INPUT  = { transcript, module_type, customer?, job_address?, photos?, company_profile, pricing_defaults }
OUTPUT = strict JSON (schema per module) → rendered into HTML template → editable → PDF
```
All AI calls go through ONE Edge Function `generate-document` with a per-module system prompt. The model must return ONLY JSON (no prose, no markdown fences). Server validates against the module's schema (zod); on validation failure it retries once with the error appended, then falls back to a graceful error.

**Universal prompt rules (baked into every module's system prompt):**
- Use the company profile verbatim (name, license, terms, warranty). Never invent credentials.
- Prices: derive from spoken prices if given; otherwise estimate from labor rate × realistic hours + materials × markup. Flag every AI-estimated number with `"estimated": true` so the UI can underline it in `--safety` dotted style with tooltip "AI estimate — verify".
- Never fabricate customer info; leave unknown fields as empty strings (render as blank lines).
- Tone: plain, professional trade language. No corporate fluff, no "I hope this finds you well".
- Region: US units and conventions.

## 5.1 💰 ESTIMATE (bundle: Estimate + Scope + Customer Email)
JSON schema:
```json
{
  "title": "", "customer": {"name":"","email":"","phone":"","address":""},
  "job_summary": "",
  "line_items": [{"description":"","qty":0,"unit":"","unit_price":0,"total":0,"type":"labor|material|other","estimated":true}],
  "subtotal":0,"tax_rate":0,"tax":0,"total":0,
  "valid_days":30,"notes":"","terms":"",
  "scope_of_work":{"overview":"","included":[""],"excluded":[""],"materials":[""],"timeline":""},
  "customer_email":{"subject":"","body":""}
}
```
Voice hints: "Replace 50 feet of privacy fence with pressure-treated pine" · "Water heater swap, 50 gallon gas, second floor closet" · "Paint 3 bedroom interior, walls and trim, about 1,400 square feet".

## 5.2 📄 PROPOSAL
Estimate schema PLUS: `{"about_us":"","why_us":[""],"process_steps":[{"step":"","detail":""}],"options":[{"name":"Good|Better|Best","description":"","total":0}],"acceptance_block":true}`. Options tier is generated only if the transcript implies alternatives; otherwise single-price. Acceptance block renders a signature/date line pair.

## 5.3 📧 EMAIL
```json
{"context_type":"quote_followup|scheduling|payment_reminder|apology_delay|upsell|general",
 "subject":"","body":"","alt_versions":[{"label":"Firmer","body":""},{"label":"Friendlier","body":""}]}
```
Result screen shows 3 tone tabs. Copy or open in mail app. No PDF for this module.

## 5.4 📋 SCOPE OF WORK (standalone)
```json
{"title":"","customer":{},"overview":"","included":[""],"excluded":[""],
 "materials_provided_by":"contractor|customer|mixed","materials":[""],
 "site_conditions":"","timeline":"","change_order_clause":"","signatures":true}
```

## 5.5 🧾 INVOICE
```json
{"invoice_number":"AUTO","customer":{},"line_items":[...same as estimate...],
 "subtotal":0,"tax":0,"total":0,"deposit_received":0,"balance_due":0,
 "due_terms":"","payment_methods":[""],"late_fee_note":"","job_reference":""}
```
`invoice_number` assigned server-side from `company_profiles.next_invoice_number` (atomic increment). "Create from estimate" shortcut appears on accepted estimates.

## 5.6 📑 CONTRACT
```json
{"title":"","parties":{"contractor":{},"customer":{}},"job_address":"",
 "scope_summary":"","price":0,"payment_schedule":[{"milestone":"","amount":0}],
 "start_date":"","est_completion":"","clauses":[{"heading":"","body":""}],
 "signature_blocks":true}
```
Clause library (toggleable in Settings → Document Settings, all default ON): Change Orders · Delays & Weather · Materials & Substitutions · Warranty · Permits & Codes · Cancellation · Dispute Resolution · Site Access · Cleanup · Photography Release. **Fixed footer on every contract, non-removable:** "This document is a general template and not legal advice. Review with an attorney for your state."

## 5.7 📸 INSPECTION REPORT
```json
{"title":"","property_address":"","inspection_date":"","inspector":"",
 "sections":[{"area":"","condition":"Good|Fair|Poor|Critical","findings":"","recommendation":"","photo_ids":[""]}],
 "summary":"","overall_condition":"","disclaimer":""}
```
Photos: user attaches up to 12 in capture screen; each photo gets an optional dictated caption; AI maps photos to sections by caption keywords; unmatched photos land in an appendix grid. PDF renders photos 2-up with captions.

## 5.8 🤖 ASK AI
Not a document generator — chat (§4.9). System prompt: jobsite office assistant for {trade}; concise; asks at most one clarifying question; offers "want me to turn that into a document?" when the answer resembles one; refuses legal/tax certainty (points to professionals); never invents code citations.

---

# 6. BACKEND — SUPABASE

## 6.1 Schema (SQL)
```sql
-- profiles: 1:1 with auth.users
create table public.company_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_name text not null,
  trade text, logo_url text, phone text, email text,
  service_area text, license_number text, insured boolean default false,
  hourly_rate numeric(10,2) default 0, markup_pct numeric(5,2) default 20,
  tax_rate numeric(5,3) default 0, payment_terms text default 'Due on receipt',
  payment_methods text[] default '{}', warranty_text text,
  estimate_valid_days int default 30, signoff_name text,
  next_invoice_number int default 1001, pdf_accent text default '#191B20',
  footer_tagline text, contract_clauses jsonb default '{}',
  plan text default 'free',                -- free | pro
  stripe_customer_id text, stripe_sub_id text,
  docs_used_this_period int default 0, period_start date default current_date,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_type text not null check (doc_type in
    ('estimate','proposal','email','scope','invoice','contract','inspection')),
  title text, customer_name text, customer_email text, customer_phone text,
  job_address text,
  content jsonb not null,            -- the module JSON, post-edits
  transcript text,                   -- original voice transcript
  amount numeric(12,2),              -- denormalized total for lists
  status text default 'draft' check (status in ('draft','sent','accepted','paid','void')),
  invoice_number int, share_token uuid default gen_random_uuid(),
  pdf_path text,                     -- storage path of last rendered PDF
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index on public.documents (user_id, created_at desc);
create index on public.documents (user_id, doc_type);

create table public.document_photos (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null, caption text, sort int default 0,
  created_at timestamptz default now()
);

create table public.ai_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null, created_at timestamptz default now()
);
create index on public.ai_chats (user_id, created_at);

create table public.usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null, event text not null,   -- doc_generated | revise | chat_msg
  doc_type text, tokens_in int, tokens_out int,
  created_at timestamptz default now()
);
```

## 6.2 RLS (enable on every table)
```sql
alter table public.company_profiles enable row level security;
create policy "own profile" on public.company_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

alter table public.documents enable row level security;
create policy "own docs" on public.documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- public share read handled by Edge Function using service role + share_token,
-- NOT by an anon RLS policy.

alter table public.document_photos enable row level security;
create policy "own photos" on public.document_photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.ai_chats enable row level security;
create policy "own chats" on public.ai_chats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.usage_events enable row level security;
create policy "own usage read" on public.usage_events for select using (auth.uid() = user_id);
-- inserts happen via Edge Functions with service role only
```

## 6.3 Storage buckets
- `logos` (public-read, user-scoped write policy `auth.uid()::text = (storage.foldername(name))[1]`)
- `doc-photos` (private, signed URLs)
- `pdfs` (private, signed URLs; share links proxied through Edge Function)

## 6.4 Edge Functions
| Function | Trigger | Responsibility |
|---|---|---|
| `generate-document` | POST from app | Auth check → quota check (free: 3/mo) → load profile → build module prompt → Claude API call (`claude-sonnet-4-6`, max_tokens 4000, temp 0.3) → zod-validate JSON (1 retry on fail) → insert `documents` row → log `usage_events` → return doc. |
| `revise-section` | POST | Takes doc id + section path + instruction → targeted Claude call returning only that section's JSON → merge, update row. Cheap + fast. |
| `render-pdf` | POST | Renders doc HTML template server-side → PDF (use `puppeteer` on a render service OR `@react-pdf/renderer` in-function) → save to `pdfs` bucket → return signed URL. |
| `share-doc` | GET (public) | `?token=` → service-role lookup by `share_token` → returns read-only HTML page of the document. |
| `send-email` | POST (Pro only, v1.1) | Resend API → sends doc + PDF to customer, BCC user → mark status `sent`. |
| `ask-ai` | POST | Chat endpoint; streams Claude response; persists both turns to `ai_chats`. |
| `stripe-webhook` | Stripe | `checkout.session.completed` → set plan=pro, store ids. `customer.subscription.deleted` → plan=free. Verify signature. |
| `reset-usage` | pg_cron monthly | Zero `docs_used_this_period`, roll `period_start`. |
| `delete-account` | POST | Cascading delete + Stripe sub cancel + auth user delete. |

## 6.5 Secrets (Supabase Edge Function env)
`ANTHROPIC_API_KEY` · `STRIPE_SECRET_KEY` · `STRIPE_WEBHOOK_SECRET` · `RESEND_API_KEY` · `SUPABASE_SERVICE_ROLE_KEY` (auto) · `APP_URL`

## 6.6 Voice pipeline
- v1: **Web Speech API** (`webkitSpeechRecognition`) — free, live interim transcripts, works on iOS Safari 17+/Chrome. Feature-detect; fall back to type mode.
- v1.1 (Pro): record audio → upload → Whisper/`voice-to-text` Edge Function for noisy-jobsite accuracy. Keep the same UI contract (transcript in, nothing else changes).

## 6.7 Data flow (Estimate happy path)
```
Tap ESTIMATE → mic record → live transcript (client)
→ POST /generate-document {transcript, module:"estimate", customer?}
→ quota ok → prompt = system(estimate) + profile + transcript
→ Claude JSON → zod ✓ → insert documents → return
→ client renders DocShell tabs (Estimate/Scope/Email) → edits PATCH documents.content
→ Send sheet → render-pdf → share/mailto/sms → status "sent"
```

---

# 7. MONETIZATION

- **Free:** 3 documents/month, watermarked footer "Made with AI Office", no in-app send, no logo on PDF.
- **Pro — $24/mo or $190/yr:** unlimited docs, logo + custom accent on PDFs, in-app email send, Whisper transcription, priority generation.
- Stripe Checkout (hosted) + customer portal. Webhook is the single source of truth for `plan`.

---

# 8. BUILD ORDER (hand this to Lovable/Claude Code in phases)

**Phase 1 — Skeleton (days 1–3):** Design tokens + Tailwind config, TabBar, Home grid, Auth, Onboarding wizard, `company_profiles` table + RLS.
**Phase 2 — Core loop (days 4–8):** Voice capture screen, `generate-document` Edge Function with ESTIMATE module only, Document Result with editing + line items, `documents` table, History list.
**Phase 3 — Bundle out (days 9–14):** Invoice, Email, Scope modules. PDF rendering. Send sheet (mailto/sms/share). Share links.
**Phase 4 — Money (days 15–18):** Quota system, Upgrade Gate, Stripe checkout + webhook + portal.
**Phase 5 — Heavies (days 19–25):** Proposal, Contract (clause library), Inspection Report (photos). Ask AI chat. Revise-section touch-ups.
**Phase 6 — Polish:** Whisper upgrade, Resend in-app email, empty states, error states, App Store PWA wrapper (Capacitor) if desired.

**Definition of done for v1:** A new user can sign up, set up their company, and produce a sent, professional estimate PDF in under 3 minutes on a phone — with zero instructions.

---

# 9. QUALITY & GUARDRAILS CHECKLIST

- [ ] Every AI-estimated price visibly flagged until user confirms/edits it
- [ ] Contract legal disclaimer non-removable
- [ ] No generation without auth + quota check server-side (never trust client)
- [ ] All Claude calls server-side only; API key never in frontend
- [ ] zod validation on every AI response; retry-once; graceful failure UI
- [ ] RLS verified with a second test account before launch
- [ ] Offline/poor-signal: transcript preserved locally (localStorage draft) if request fails — user never loses what they spoke
- [ ] PDFs open correctly in iOS Messages, Gmail, WhatsApp previews
- [ ] Lighthouse mobile: LCP < 2.5s on Home
- [ ] Sunlight test: all text ≥ 4.5:1 contrast

*— End of spec v1.0 —*
