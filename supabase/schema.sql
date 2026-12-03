create extension if not exists pgcrypto;

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_jcb_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.app_admins
    where user_id = auth.uid()
  );
$$;

create table if not exists public.business_profile (
  id smallint primary key default 1 check (id = 1),
  business_name text not null,
  address text not null,
  postal_code text not null,
  city text not null,
  phone text not null,
  email text not null,
  siret text,
  vat_number text,
  vat_rate numeric(5,2) not null default 0,
  vat_note text,
  payment_terms text,
  bank_details text,
  updated_at timestamptz not null default now()
);

insert into public.business_profile (
  id, business_name, address, postal_code, city, phone, email, siret,
  vat_rate, vat_note, payment_terms
) values (
  1, 'JCB Élagage Abattage Multiservices',
  '986 Rte des Bois', '47470', 'Dondas',
  '06 78 35 40 17', 'jean-cyril-bonnet@orange.fr',
  '951 098 342 00011',
  0, 'TVA non applicable - article 293 B du CGI à confirmer selon le régime réel',
  'Devis valable 30 jours. Paiement selon les conditions convenues avant le démarrage des travaux.'
) on conflict (id) do nothing;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  address text,
  postal_code text,
  city text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  unit text not null default 'forfait',
  unit_price numeric(12,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.catalog_items (name, description, unit, unit_price, active)
select 'Débarras et valorisation de matériel', 'Débarras, tri, évacuation et orientation vers une filière de valorisation lorsque cela est possible.', 'forfait', 0, true
where not exists (
  select 1 from public.catalog_items
  where name = 'Débarras et valorisation de matériel'
);

create type public.lead_status as enum ('new', 'contacted', 'converted', 'archived');
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text not null,
  city text,
  service text,
  details text not null,
  status public.lead_status not null default 'new',
  netlify_submission_id text unique,
  created_at timestamptz not null default now()
);

create type public.quote_status as enum ('draft', 'sent', 'accepted', 'rejected');
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid not null references public.clients(id) on delete restrict,
  status public.quote_status not null default 'draft',
  issue_date date not null default current_date,
  valid_until date,
  notes text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create type public.invoice_status as enum ('draft', 'issued', 'paid', 'overdue', 'cancelled');
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid not null references public.clients(id) on delete restrict,
  quote_id uuid references public.quotes(id) on delete set null,
  status public.invoice_status not null default 'draft',
  issue_date date not null default current_date,
  due_date date,
  paid_at date,
  notes text,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.document_counters (
  kind text not null check (kind in ('quote', 'invoice')),
  year integer not null,
  current_value integer not null default 0,
  primary key (kind, year)
);

create or replace function public.next_document_number(document_kind text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  this_year integer := extract(year from current_date);
  next_value integer;
  prefix text;
begin
  if not public.is_jcb_admin() then
    raise exception 'Accès refusé';
  end if;
  if document_kind not in ('quote', 'invoice') then
    raise exception 'Type de document inconnu';
  end if;
  insert into public.document_counters(kind, year, current_value)
  values (document_kind, this_year, 1)
  on conflict (kind, year)
  do update set current_value = public.document_counters.current_value + 1
  returning current_value into next_value;
  prefix := case when document_kind = 'quote' then 'D' else 'F' end;
  return prefix || '-' || this_year || '-' || lpad(next_value::text, 4, '0');
end;
$$;

alter table public.app_admins enable row level security;
alter table public.business_profile enable row level security;
alter table public.clients enable row level security;
alter table public.catalog_items enable row level security;
alter table public.leads enable row level security;
alter table public.quotes enable row level security;
alter table public.invoices enable row level security;
alter table public.document_counters enable row level security;

create policy "admins manage app_admins" on public.app_admins
  for all to authenticated using (public.is_jcb_admin()) with check (public.is_jcb_admin());
create policy "admins read profile" on public.business_profile
  for select to authenticated using (public.is_jcb_admin());
create policy "admins write profile" on public.business_profile
  for all to authenticated using (public.is_jcb_admin()) with check (public.is_jcb_admin());

do $$
declare table_name text;
begin
  foreach table_name in array array['clients', 'catalog_items', 'leads', 'quotes', 'invoices']
  loop
    execute format('create policy %I on public.%I for select to authenticated using (public.is_jcb_admin())',
      'admins read ' || table_name, table_name);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_jcb_admin())',
      'admins insert ' || table_name, table_name);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_jcb_admin()) with check (public.is_jcb_admin())',
      'admins update ' || table_name, table_name);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_jcb_admin())',
      'admins delete ' || table_name, table_name);
  end loop;
end
$$;

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.next_document_number(text) to authenticated;
