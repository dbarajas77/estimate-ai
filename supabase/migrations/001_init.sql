-- AI Office — initial schema (Master Spec §6.1–6.3 verbatim + storage buckets)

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

-- RLS (§6.2)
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

-- Storage buckets (§6.3)
insert into storage.buckets (id, name, public)
values
  ('logos', 'logos', true),
  ('doc-photos', 'doc-photos', false),
  ('pdfs', 'pdfs', false);

-- logos: public-read, user-scoped write (folder = auth.uid())
create policy "logos public read" on storage.objects
  for select using (bucket_id = 'logos');

create policy "logos user insert" on storage.objects
  for insert with check (
    bucket_id = 'logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "logos user update" on storage.objects
  for update using (
    bucket_id = 'logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "logos user delete" on storage.objects
  for delete using (
    bucket_id = 'logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- doc-photos: private, user-scoped
create policy "doc photos own" on storage.objects
  for all using (
    bucket_id = 'doc-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'doc-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- pdfs: private, user-scoped
create policy "pdfs own" on storage.objects
  for all using (
    bucket_id = 'pdfs'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'pdfs'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
