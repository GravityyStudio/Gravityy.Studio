-- Razorpay payments against a quotation or invoice: an advance (default 50% of the total, editable per document)
-- and the balance, which the client can pay once the studio opens it at project completion.
-- Additive only. Rows are written by the server with the service role; admins can read them.

alter table public.documents
  add column if not exists advance_amount integer check (advance_amount is null or advance_amount > 0), -- rupees incl. GST; null = 50% of the total
  add column if not exists balance_open boolean not null default false; -- true once the project is complete and the balance can be paid

create table if not exists public.document_payments (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents (id) on delete cascade,
  stage text not null check (stage in ('advance', 'balance')),
  order_id text not null unique, -- Razorpay order, created server-side with the amount below
  payment_id text unique, -- Razorpay payment, set once paid
  amount_minor integer not null check (amount_minor > 0), -- paise
  status text not null default 'created' check (status in ('created', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists document_payments_document_idx on public.document_payments (document_id);

alter table public.document_payments enable row level security;
create policy "document_payments: admin read" on public.document_payments for select using ((select private.is_admin()));
