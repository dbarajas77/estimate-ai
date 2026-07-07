# Phase 3 — Supabase setup

Run these steps once per environment (local + production).

## 1. Create a Supabase project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Pick a name (e.g. `ai-office`), region, and database password. Wait for provisioning.

## 2. Run the migration

**Option A — SQL Editor (quickest)**

1. Dashboard → **SQL** → **New query**.
2. Paste the full contents of `supabase/migrations/001_init.sql`.
3. Click **Run**. Confirm: 5 tables, RLS policies, 3 storage buckets.

**Option B — Supabase CLI**

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

## 3. Auth providers

### Email magic link

1. Dashboard → **Authentication** → **Providers** → **Email**.
2. Enable **Email** provider (magic link is the default OTP flow).
3. **Authentication** → **URL configuration**:
   - **Site URL:** `http://localhost:5173` (dev) or your deployed app URL.
   - **Redirect URLs:** add `http://localhost:5173/home` and your production `/home` URL.

### Google OAuth

1. [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → **Credentials** → **Create OAuth client ID** (Web application).
2. **Authorized JavaScript origins:** `http://localhost:5173`, your production origin.
3. **Authorized redirect URIs:** `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
4. Copy Client ID + Client Secret into Supabase → **Authentication** → **Providers** → **Google** → Enable.

## 4. App environment variables

1. Supabase → **Project Settings** → **API**.
2. Copy **Project URL** and **anon public** key.
3. In `app/`, copy `.env.example` → `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

4. Restart the dev server: `pnpm dev` (from `app/`).

## 5. Verify definition of done

| Check | How |
|---|---|
| Sign up with real email | `/login` → enter email → open magic link → lands on `/onboarding` or `/home` |
| Onboarding writes profile | Complete wizard with company name + optional logo → row in `company_profiles` |
| Live header | `/home` shows your company name, logo (or fallback), plan pill |
| Settings read/write | `/settings/company`, `/settings/pricing`, `/settings/documents` load and save |
| RLS isolation | Second test account cannot `select` first account's `company_profiles` row (Table Editor or SQL as user B) |

### RLS spot-check (SQL Editor)

Sign in as User A, note `auth.uid()`. As User B, run:

```sql
select * from company_profiles where id = 'USER_A_UUID';
```

Should return **0 rows** (policy blocks cross-tenant reads).

## 6. Storage note

Logo uploads go to `logos/{user_id}/logo.{ext}` (public-read bucket). Path must start with the authenticated user's UUID — enforced by storage policies in the migration.
