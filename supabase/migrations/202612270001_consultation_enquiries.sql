-- A Cosmic Promise: secure consultation enquiry inbox
-- Apply this migration in the Supabase SQL Editor before enabling the API endpoint.
create table if not exists public.consultation_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) between 7 and 30),
  country text,
  service text not null,
  mode text not null,
  preferred_date date,
  preferred_time text,
  question text,
  privacy_consent boolean not null default false,
  status text not null default 'new' check (status in ('new','contacted','scheduled','closed','spam')),
  created_at timestamptz not null default now()
);

alter table public.consultation_enquiries enable row level security;

-- Intentionally create no anon/authenticated policies.
-- Only the server-side Vercel function may insert using the Supabase service-role key.
-- Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.
create index if not exists consultation_enquiries_created_at_idx
  on public.consultation_enquiries (created_at desc);
create index if not exists consultation_enquiries_status_idx
  on public.consultation_enquiries (status);
