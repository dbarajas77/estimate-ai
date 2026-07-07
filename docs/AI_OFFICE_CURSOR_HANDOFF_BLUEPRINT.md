# AI OFFICE — CURSOR HANDOFF BLUEPRINT v1.0
### The connective tissue. How everything is wired: architecture, routes, navigation, data flow, folder structure, and paste-ready build phases.
### Companion docs: `AI_OFFICE_MASTER_SPEC.md` (behavior + backend, source of truth) · `AI_OFFICE_SCREEN_RENDER_PACK.md` (app look) · `AI_OFFICE_MARKETING_SITE_RENDER_PACK.md` (site look) · your approved PNGs.

**Tiebreaker rule (repeat it to Cursor often):** Spec wins on behavior. Approved image wins on look. This blueprint wins on structure.

---

# 1. TECH STACK (final decisions — don't relitigate these mid-build)

| Layer | Choice | Why |
|---|---|---|
| App frontend | **React 18 + Vite + TypeScript** | Fast, simple, Cursor/Claude Code handles it natively |
| Styling | **Tailwind CSS** + CSS variables for tokens | Tokens once, inherited everywhere |
| Routing | **React Router v6** | Simple SPA routing, route map below |
| Server state | **TanStack Query (React Query)** | Caching, retries, optimistic updates for doc edits |
| Local/UI state | React state + one small **Zustand** store for the capture flow | Transcript must survive navigation + failures |
| Forms | **react-hook-form + zod** | Same zod schemas shared with Edge Functions |
| Backend | **Supabase** (Postgres, Auth, Storage, Edge Functions) | Already specced in Master Spec §6 |
| AI | **Anthropic API** via Edge Functions only | Key never touches the client |
| Payments | **Stripe Checkout + customer portal + webhook** | Master Spec §7 |
| Mobile strategy | **PWA first** (installable, offline shell), Capacitor wrapper later if app stores matter | One codebase, phone + desktop |
| Marketing site | **Static HTML/CSS pages** (plain files, no framework) | SEO, speed, and hard separation from the app |
| Hosting | App → Vercel/Netlify. Site → same host, separate directory/domain root. | |

## 1.1 The Two-Surface Rule (non-negotiable)

```
aioffice.com          → /site  (static HTML marketing pages, W1–W9)
app.aioffice.com      → /app   (React SPA, Screens 01–15)
```

The marketing site is **plain static HTML/CSS files**. The app is **React**. They share design tokens via one copied CSS file, nothing else. No shared components, no marketing pages living as React routes. This prevents the dead-component trap: there is exactly ONE place any given page can live. If you're editing marketing copy, you are in `/site`. Period.

---

# 2. REPO STRUCTURE

```
ai-office/
├── .cursor/rules/ai-office.mdc        ← §8 below, create this FIRST
├── docs/
│   ├── AI_OFFICE_MASTER_SPEC.md
│   ├── AI_OFFICE_SCREEN_RENDER_PACK.md
│   ├── AI_OFFICE_MARKETING_SITE_RENDER_PACK.md
│   └── renders/                       ← your approved PNGs, named 01-auth.png … W9-legal.png
├── site/                              ← STATIC MARKETING (deploys to aioffice.com)
│   ├── index.html                     ← W1
│   ├── how-it-works.html              ← W2
│   ├── pricing.html                   ← W3
│   ├── trades/plumbers.html           ← W4 (template; stamp per trade)
│   ├── samples.html                   ← W5
│   ├── about.html                     ← W6
│   ├── contact.html                   ← W7
│   ├── privacy.html / terms.html      ← W9
│   ├── css/tokens.css                 ← single source of design tokens
│   └── css/site.css
├── app/                               ← REACT SPA (deploys to app.aioffice.com)
│   ├── src/
│   │   ├── styles/tokens.css          ← copied from site/css/tokens.css, kept in sync
│   │   ├── lib/supabase.ts
│   │   ├── lib/schemas/               ← zod schemas per module (shared shapes w/ Edge Fns)
│   │   ├── stores/captureStore.ts     ← Zustand: transcript, module, photos, status
│   │   ├── components/                ← §5 component inventory
│   │   ├── screens/                   ← one folder per screen, §4 route map
│   │   ├── hooks/                     ← useVoice, useQuota, useDocument
│   │   └── router.tsx
│   └── index.html
└── supabase/
    ├── migrations/001_init.sql        ← Master Spec §6.1–6.3 verbatim
    └── functions/
        ├── generate-document/
        ├── revise-section/
        ├── render-pdf/
        ├── share-doc/
        ├── ask-ai/
        ├── stripe-webhook/
        ├── reset-usage/
        └── delete-account/
```

---

# 3. NAVIGATION MAP (how every screen connects)

```
                    aioffice.com (static site)
   W1 Home ─ W2 How ─ W3 Pricing ─ W4 Trades ─ W5 Samples ─ W6 About ─ W7 Contact
        └────────────── every "Try it free" CTA ──────────────┘
                              │
                              ▼
                   app.aioffice.com/login  (Screen 01 / W8)
                              │  (magic link / Google)
                              ▼
              first login? ── yes ──► /onboarding (Screens 02–03, 4 steps)
                              │ no                       │ finish
                              ▼◄────────────────────────┘
                        /home (Screen 04)  ◄────────── TAB BAR ──────────►
                              │                    /history (10)   /settings (11)
        tap any of 7 doc cards│  tap ASK AI                │             │
                              ▼        ▼                   ▼             ├─ /settings/company
                    /capture/:module  /ask (12)    /doc/:id (07)         ├─ /settings/pricing
                     (Screens 05, 14)                                    ├─ /settings/documents
                              │ stop + "Build it"                        └─ /settings/subscription
                              ▼
                     [quota check] ── over quota ──► /upgrade (13, modal route)
                              │ ok
                              ▼
                      /generating (06)
                              │ success              │ failure
                              ▼                      ▼
                        /doc/:id (07) ◄── "Try again" / "Edit transcript" → back to /capture
                              │
              ┌───────────────┼──────────────────┐
              ▼               ▼                  ▼
        [Edit inline]   [Send sheet (09)]   [⋯ menu: duplicate/delete/mark]
        line item sheet   email/text/share/link
              (08)              │
                                ▼
                        status → "sent" → appears in /home Recent + /history
```

**Navigation rules:**
- Tab bar (Home/History/Settings) visible on: /home, /history, /settings/*. Hidden on: capture, generating, doc view, ask, upgrade, onboarding.
- /capture, /generating are **dark screens** (pine #14231C); everything else bone.
- Back from /doc/:id goes to wherever you came from (home or history) — use location state.
- /upgrade renders as a full-screen modal route over anything; ✕ returns to previous.
- Deep link /doc/:id works cold (History rows, notification taps later).
- /share/:token is a PUBLIC read-only route (no auth) rendering DocShell only — served by the app but hits the `share-doc` Edge Function.

---

# 4. ROUTE MAP → SCREEN → RENDER IMAGE

| Route | Screen file | Render PNG | Auth? |
|---|---|---|---|
| /login | screens/Login | 01 | public |
| /onboarding | screens/Onboarding (4-step wizard) | 02, 03 | auth |
| /home | screens/Home | 04, 15 (empty) | auth |
| /capture/:module | screens/Capture | 05, 14 (inspection) | auth |
| /generating | screens/Generating | 06 | auth |
| /doc/:id | screens/Document | 07 (+ sheets 08, 09) | auth |
| /history | screens/History | 10 | auth |
| /settings + children | screens/Settings/* | 11 | auth |
| /ask | screens/AskAI | 12 | auth |
| /upgrade | screens/Upgrade (modal) | 13 | auth |
| /share/:token | screens/SharedDoc | (DocShell from 07) | public |

`:module` ∈ estimate · proposal · email · scope · invoice · contract · inspection. One Capture screen, configured per module (hints, optional fields, photos for inspection) from a `MODULES` config object — never seven copies of the screen.

---

# 5. COMPONENT INVENTORY (build these BEFORE any screen)

From Master Spec §3, in build order:
1. `tokens.css` + Tailwind config (Crew palette: bone #F6F2EA, white, forest #1E3A2E, brass #C89B5A, charcoal #2B2B28, line #E6DFD2, pine #14231C, approve #2E7D4F, flag #C6362B; fonts Roboto Slab / Source Sans 3 / IBM Plex Mono; radii 10/14/16/20)
2. Buttons: Primary (forest) / Secondary / Ghost / Destructive
3. AppInput family (text, textarea, currency-mono, phone) — every text input gets the brass mic-dictate icon
4. JobCard · StatusPill · Toast · TabBar
5. BottomSheet (base for 08 line-item editor and 09 send sheet)
6. MicButton (idle / recording with pulse rings) + Waveform (Web Audio analyser)
7. DocShell + LineItemRow (WYSIWYG document = same HTML the PDF renders)
8. UpgradeGate · VoiceHintChips · SegmentedTabs

Every component gets a `/dev/components` playground route during build so you can eyeball them against the renders before screens exist.

---

# 6. STATE & DATA FLOW (the wiring)

## 6.1 Capture flow state (Zustand `captureStore`)
```
{ module, transcript, interimTranscript, isRecording, photos[], customer{},
  status: idle|recording|review|generating|error, error? }
```
- Transcript is ALSO mirrored to localStorage on every change → if generation fails or the app dies, the user's spoken words survive. Restore banner on next open: "Pick up where you left off?"

## 6.2 Server state (React Query keys)
```
['profile']              company_profiles row (staleTime 5m)
['documents', filters]   history list
['document', id]         single doc; edits = optimistic mutation PATCH content jsonb
['quota']                docs_used_this_period vs plan (refetch after every generate)
['chat']                 ai_chats messages (infinite query)
```

## 6.3 The generate round-trip
```
Capture "Build it" → captureStore.status=generating → navigate /generating
→ POST edge/generate-document {module, transcript, customer, photos[]}
   (server: auth → quota → profile → Claude → zod validate (1 retry) → insert)
→ 200 {document} → invalidate ['documents'],['quota'] → navigate /doc/:id (replace)
→ 402 quota → navigate /upgrade
→ 4xx/5xx → status=error on /generating → "Try again" | "Edit transcript"
```

## 6.4 Edits & touch-ups
- Inline text edits: debounced 800ms PATCH to documents.content (optimistic).
- Line items: BottomSheet save → recompute subtotal/tax/total client-side with the SAME pure function the server uses (put it in lib/schemas, share the math).
- "AI touch-up" on a section: POST edge/revise-section {docId, path, instruction} → merge response into content → invalidate ['document', id].

## 6.5 Auth guard
- Root loader checks Supabase session → no session → /login.
- Session but no company_profiles row → /onboarding.
- profile.plan + quota fetched once into context; UpgradeGate reads it.

---

# 7. SCALABILITY (what makes this hold up)

- **Stateless everything:** all state in Postgres/Storage; Edge Functions scale horizontally free. No servers to babysit.
- **Modules are config, not code paths:** new document type = new entry in MODULES config + one prompt + one zod schema. No new screens.
- **Prompts as versioned files:** `supabase/functions/generate-document/prompts/estimate.v1.ts` etc. Bump versions, never edit in place — you can A/B and roll back.
- **usage_events table is your analytics** from day one: docs by type, tokens, failures. Don't bolt on analytics later; it's already there.
- **jsonb content column** means document schema evolves without migrations; zod version tag inside content (`"schema_v":1`).
- **Rate limiting:** per-user limiter inside generate-document (e.g., 6/min) — protects your Anthropic bill from a stuck client.
- **PDF rendering isolated** in its own function → can move to a dedicated render service later without touching the app.
- **Trades landing pages are stamped static files** → 6 pages today, 40 later, zero app impact.
- **Cost guardrail:** Sonnet for generation, max_tokens 4000, temp 0.3; revise-section only regenerates the touched section. A Pro user costs you cents/month.

---

# 8. `.cursor/rules/ai-office.mdc` (create this file first, verbatim)

```
# AI Office project rules

## Modes
Every task starts tagged RECON or BUILD. RECON = read and report, change nothing.
BUILD = implement exactly the scoped change. Never drift between them.

## Source-of-truth hierarchy
1. docs/AI_OFFICE_MASTER_SPEC.md      — behavior, backend, schemas
2. docs/renders/*.png                  — visual truth for the screen being built
3. docs/*RENDER_PACK.md                — written description of each screen
4. AI_OFFICE_CURSOR_HANDOFF (this repo's blueprint) — routes, structure, wiring
Spec wins on behavior. Image wins on look. Blueprint wins on structure.

## The Two-Surface Rule
site/ = static HTML marketing. app/ = React SPA. NEVER create marketing pages as
React routes. NEVER add React to site/. If asked to edit a page, first state which
surface it lives on and its exact file path.

## Live-vs-dead discipline
Before editing any file, confirm it is imported/served (trace the import chain or
the deploy config). If a file appears orphaned, STOP and report — do not patch it.

## Design tokens
All colors/fonts/radii come from tokens.css / Tailwind config. Never hardcode a
hex value in a component. If a needed token is missing, add it to tokens first.

## Backend rules
- Anthropic + Stripe keys exist ONLY in Edge Function env. Never in app/ or site/.
- Every table has RLS; every new query gets checked against policies.
- All AI responses zod-validated server-side; retry once, then fail gracefully.
- Quota is enforced server-side in generate-document; client checks are cosmetic.

## Style
Mobile-first (390px), 56px+ touch targets, no gradients, no glassmorphism.
Dark screens (#14231C) ONLY for capture and generating routes.

## Communication
Terse. Single-step instructions. Front-load any warning about breaking changes
BEFORE making them. Never present option menus when one answer is clearly right.
```

---

# 9. BUILD PHASES — PASTE-READY CURSOR PROMPTS

Run in order. Don't start a phase until the previous one is approved on your phone.

**PHASE 0 — Scaffold**
> BUILD: Create the repo structure exactly as in the blueprint §2: /site, /app (Vite + React + TS + Tailwind + React Router + TanStack Query + Zustand + react-hook-form + zod), /supabase, /docs, .cursor/rules/ai-office.mdc with the contents from blueprint §8. Create site/css/tokens.css and app/src/styles/tokens.css with the Crew palette, fonts, radii from §5. Wire Tailwind to the tokens. Add a /dev/components playground route. Nothing else.

**PHASE 1 — Components**
> BUILD: Implement the component inventory from blueprint §5 in the listed order, matching docs/renders/04-home.png and 07-document.png for visual truth. Populate /dev/components with every component in every state. No screens yet.

**PHASE 2 — Static app screens**
> BUILD: Implement all routes from blueprint §4 as static screens with realistic mock data (use the fence-job example: $5,400 estimate, Miller Residence). Full navigation per the map in §3, including tab bar visibility rules, dark screens for /capture and /generating, and the modal /upgrade route. Everything tappable end-to-end. No Supabase yet.

**PHASE 3 — Supabase foundation**
> BUILD: Apply supabase/migrations/001_init.sql from Master Spec §6.1–6.3 (tables, RLS, buckets). Wire Supabase Auth (magic link + Google) into /login, session guard, and the /onboarding wizard writing company_profiles. Swap /home header + /settings to live profile data.

**PHASE 4 — The core loop**
> BUILD: Implement edge function generate-document per Master Spec §6.4 with the ESTIMATE module only (prompt in prompts/estimate.v1.ts, zod validation, retry-once, quota check, usage_events logging). Wire the full capture→generating→doc round-trip per blueprint §6.3 including localStorage transcript survival. Wire inline edits + line-item math per §6.4.

**PHASE 5 — Out from the core**
> BUILD, one at a time in this order, approving each: invoice module (atomic invoice numbering) → email module (3 tone tabs, no PDF) → scope module → render-pdf function + PDF button → send sheet (mailto/sms/native share) → share-doc public route → history filters/search/swipe actions.

**PHASE 6 — Money**
> BUILD: Stripe checkout, webhook (plan source of truth), customer portal link, quota enforcement + UpgradeGate flows, reset-usage cron.

**PHASE 7 — Heavies**
> BUILD, one at a time: proposal module → contract module (clause library from settings, fixed legal footer) → inspection module (photo upload to doc-photos, captions, appendix grid in PDF) → ask-ai chat (streaming) → revise-section touch-ups.

**PHASE 8 — Site**
> BUILD: The static marketing site in /site, pages W1–W9 per the marketing render pack and approved renders. Shared nav/footer as HTML partials or a tiny build script. Lighthouse mobile ≥ 95. Wire every CTA to app.aioffice.com/login.

**PHASE 9 — Ship checklist**
> RECON then BUILD: Run the Master Spec §9 guardrails checklist item by item and report pass/fail before fixing anything.

---

# 10. WHAT YOU (DANIEL) DO VS WHAT CURSOR DOES

| You | Cursor |
|---|---|
| Drop approved PNGs into docs/renders/ | Everything in §9 |
| Create Supabase project, run migration, set secrets (ANTHROPIC_API_KEY, STRIPE_*, RESEND_*) | |
| Stripe account: product, price, webhook endpoint | |
| Domains: aioffice.com → /site, app subdomain → /app | |
| Approve each phase ON YOUR PHONE before the next | |

*— End of blueprint v1.0 —*
