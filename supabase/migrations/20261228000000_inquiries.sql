-- Inquiries from the website. Only the server reads or writes them, with the secret key (lib/store.ts).
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'booked', 'closed')),
  notes text not null default '',
  -- What the client sent: contact details, date, guests, message, selections and estimate
  details jsonb not null
);

create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

-- Personal data: row level security with no policies, so the public (publishable) key can never reach it.
alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon, authenticated;
grant select, insert, update, delete on public.inquiries to service_role;
