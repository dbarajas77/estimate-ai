# Phase 4 — generate-document deploy

Estimate module only. Secret name: **`ANTHROPIC_API_KEY`** (exact).

## Operator steps (you only)

### 1. Set the Anthropic secret

Supabase Dashboard → **Project Settings** → **Edge Functions** → **Secrets**

| Name | Value |
|------|--------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (`sk-ant-…`) |

Or CLI:

```bash
supabase secrets set ANTHROPIC_API_KEY=sk-ant-your-key-here --project-ref YOUR_PROJECT_REF
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically in Edge Functions — do not set those manually.

### 2. Deploy the function

From repo root (with [Supabase CLI](https://supabase.com/docs/guides/cli) installed and linked):

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy generate-document
```

Or paste `supabase/functions/generate-document/index.ts` (+ `_shared/` + `prompts/`) via Dashboard → **Edge Functions** → **Deploy**.

### 3. Verify

```bash
curl -i -X POST "https://YOUR_PROJECT_REF.supabase.co/functions/v1/generate-document" \
  -H "Authorization: Bearer YOUR_USER_JWT" \
  -H "Content-Type: application/json" \
  -d '{"module":"estimate","transcript":"Replace 40 feet of cedar fence, one gate, haul off old fence."}'
```

Expect `200` + `{ "document": { ... } }` or `402` if free quota exhausted.

### 4. App env (already done in Phase 3)

`app/.env` must have `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Restart `pnpm dev` after any env change.

## Definition of done (phone test)

1. `/capture/estimate` → speak a fence job (or type)
2. **Build it** → `/generating` → real AI estimate
3. `/doc/:id` shows your company header + line items
4. Row appears in **Recent** and **History**

## Not in Phase 4 scope

- Other modules (proposal, invoice, …)
- `revise-section`, PDF render, Stripe
- AI touch-up / Send sheet actions (UI stubs remain)
