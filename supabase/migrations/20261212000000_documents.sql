-- Quotations and invoices made in Admin → Quotes & invoices (rendered from the studio's A4 templates).
-- Admin-only through RLS. Clients open a document through its unguessable token on /d/[token]; that page reads it
-- with the service role on the server, so there is no anon policy and browsers can never list documents.
-- Amounts are whole rupees in `items`; totals are computed by lib/docs.ts, not stored.

create sequence public.documents_quote_seq;
create sequence public.documents_invoice_seq;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('quote', 'invoice')),
  number text not null unique,
  token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined', 'paid', 'void')),
  client jsonb not null default '{}'::jsonb,   -- { name, company, address, email, phone, gstin }
  project text check (length(project) <= 200),
  timeline text not null default 'standard' check (timeline in ('flexible', 'standard', 'rush')),
  items jsonb not null default '[]'::jsonb,    -- [{ service, scope, description, amount }]
  currency text not null default 'INR' check (currency = 'INR'),
  tax_rate numeric(5, 4) not null default 0.18 check (tax_rate between 0 and 1),
  notes text check (length(notes) <= 2000),
  issued_on date not null default current_date,
  due_on date,
  quote_id uuid references public.documents (id) on delete set null,
  sent_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index documents_created_at_idx on public.documents (created_at desc);
create index documents_quote_id_idx on public.documents (quote_id);
create index documents_created_by_idx on public.documents (created_by);

-- GS-QT-2026-0001 / GS-INV-2026-0001, one counter per kind.
create or replace function private.documents_number() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.number is null or new.number = '' then
    new.number := case new.kind
      when 'quote' then 'GS-QT-' || to_char(new.issued_on, 'YYYY') || '-' || lpad(nextval('public.documents_quote_seq')::text, 4, '0')
      else 'GS-INV-' || to_char(new.issued_on, 'YYYY') || '-' || lpad(nextval('public.documents_invoice_seq')::text, 4, '0')
    end;
  end if;
  return new;
end $$;

create trigger documents_number before insert on public.documents for each row execute function private.documents_number();

create or replace function private.documents_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger documents_touch before update on public.documents for each row execute function private.documents_touch();

alter table public.documents enable row level security;
revoke all on public.documents from anon, authenticated;
grant select, insert, update, delete on public.documents to authenticated;
create policy documents_admin_all on public.documents for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
