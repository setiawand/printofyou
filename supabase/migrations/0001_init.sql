-- Figurku.id initial schema
-- See ARCHITECTURE.md section 3 (Data Model) and section 4 (Order State Machine).

create extension if not exists "pgcrypto";

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_phone text not null,
  customer_email text,
  photo_url text not null,
  style text not null check (style in ('chibi', 'simpsons', 'minecraft', '8bit')),
  fulfillment_type text not null check (fulfillment_type in ('print_9cm', 'print_12cm', 'digital')),
  price_idr integer not null,
  shipping_idr integer not null default 0,
  status text not null default 'pending_payment' check (
    status in (
      'pending_payment', 'paid', 'generating', 'awaiting_review',
      'approved', 'printing', 'shipped', 'delivered'
    )
  ),
  revisions_used integer not null default 0,
  max_revisions integer not null default 3,
  digital_terms_accepted_at timestamptz,
  design_approved_at timestamptz,
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_customer_phone_idx on orders (customer_phone);
create index if not exists orders_status_idx on orders (status);

create table if not exists order_generations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  generation_index integer not null,
  tripo_job_id text not null,
  model_url text,
  status text not null default 'pending' check (status in ('pending', 'ready', 'failed')),
  created_at timestamptz not null default now(),
  unique (order_id, generation_index)
);

create index if not exists order_generations_order_id_idx on order_generations (order_id);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  midtrans_transaction_id text not null,
  amount_idr integer not null,
  method text not null check (method in ('qris', 'gopay', 'bank_transfer')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'failed')),
  webhook_payload jsonb not null default '{}'::jsonb,
  confirmed_at timestamptz
);

create index if not exists payments_order_id_idx on payments (order_id);
create unique index if not exists payments_midtrans_transaction_id_idx on payments (midtrans_transaction_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists orders_set_updated_at on orders;
create trigger orders_set_updated_at
  before update on orders
  for each row execute function set_updated_at();

-- RLS: locked down by default. All application access goes through the
-- server-side service-role client (see src/lib/supabase/server.ts); no
-- policies are defined here for anon/authenticated roles.
alter table orders enable row level security;
alter table order_generations enable row level security;
alter table payments enable row level security;
