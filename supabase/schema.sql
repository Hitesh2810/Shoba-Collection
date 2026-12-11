-- Jewellery catalogue schema for Supabase PostgreSQL

create extension if not exists "uuid-ossp";

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_suppliers_name_normalized
  on public.suppliers (lower(trim(name)));

create table if not exists public.images (
  id uuid primary key default uuid_generate_v4(),
  image_code text not null unique,
  entered_number integer not null,
  serial_number bigint not null unique,
  category_id uuid not null references public.categories(id) on delete restrict,
  image_url text not null,
  storage_path text not null,
  category_serial_number bigint,
  original_cost numeric(12, 2),
  retail_cost numeric(12, 2),
  supplier_id uuid references public.suppliers(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.images
  add column if not exists category_serial_number bigint,
  add column if not exists original_cost numeric(12, 2),
  add column if not exists retail_cost numeric(12, 2),
  add column if not exists supplier_id uuid;

do $$
declare
  supplier_id_att smallint;
  supplier_pk_att smallint;
  supplier_fk_name text;
begin
  select attnum into supplier_id_att
  from pg_attribute
  where attrelid = 'public.images'::regclass
    and attname = 'supplier_id'
    and not attisdropped;

  select attnum into supplier_pk_att
  from pg_attribute
  where attrelid = 'public.suppliers'::regclass
    and attname = 'id'
    and not attisdropped;

  if supplier_id_att is null or supplier_pk_att is null then
    raise exception 'Expected public.images.supplier_id and public.suppliers.id columns.';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.suppliers'::regclass
      and contype = 'p'
      and conkey = array[supplier_pk_att]::smallint[]
  ) then
    raise exception 'public.suppliers.id must be the table primary key before linking images.';
  end if;

  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.images'::regclass
      and conname = 'images_supplier_id_fkey'
      and not (
        confrelid = 'public.suppliers'::regclass
        and contype = 'f'
        and conkey = array[supplier_id_att]::smallint[]
        and confkey = array[supplier_pk_att]::smallint[]
      )
  ) then
    raise exception 'Constraint images_supplier_id_fkey exists but does not reference public.suppliers(id).';
  end if;

  select conname into supplier_fk_name
  from pg_constraint
  where conrelid = 'public.images'::regclass
    and confrelid = 'public.suppliers'::regclass
    and contype = 'f'
    and conkey = array[supplier_id_att]::smallint[]
    and confkey = array[supplier_pk_att]::smallint[]
  limit 1;

  if supplier_fk_name is null then
    alter table public.images
      add constraint images_supplier_id_fkey
      foreign key (supplier_id)
      references public.suppliers(id)
      on delete set null
      not valid;
  elsif supplier_fk_name <> 'images_supplier_id_fkey' then
    execute format(
      'alter table public.images rename constraint %I to images_supplier_id_fkey',
      supplier_fk_name
    );
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.images'::regclass
      and conname = 'images_supplier_id_fkey'
      and convalidated
  ) and not exists (
    select 1
    from public.images i
    where i.supplier_id is not null
      and not exists (
        select 1 from public.suppliers s where s.id = i.supplier_id
      )
  ) then
    alter table public.images
      validate constraint images_supplier_id_fkey;
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'images_original_cost_positive'
      and conrelid = 'public.images'::regclass
  ) then
    alter table public.images
      add constraint images_original_cost_positive
      check (original_cost is null or original_cost > 0);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'images_retail_cost_positive'
      and conrelid = 'public.images'::regclass
  ) then
    alter table public.images
      add constraint images_retail_cost_positive
      check (retail_cost is null or retail_cost > 0);
  end if;
end;
$$;

insert into public.categories (name, slug)
values
  ('Rings', 'rings'),
  ('Bangles', 'bangles'),
  ('Earrings', 'earrings'),
  ('Necklaces', 'necklaces'),
  ('Jewellery Sets', 'jewellery-sets'),
  ('Anklets', 'anklets'),
  ('Fashion Jewellery', 'fashion-jewellery'),
  ('Antique Jewellery', 'antique-jewellery'),
  ('Anti-Tarnish Jewellery', 'anti-tarnish-jewellery'),
  ('Other', 'other')
on conflict (name) do nothing;

create sequence if not exists public.image_serial_seq;

do $$
declare
  max_serial bigint;
  sequence_serial bigint;
  sequence_called boolean;
begin
  select max(serial_number) into max_serial from public.images;
  select last_value, is_called into sequence_serial, sequence_called from public.image_serial_seq;
  if max_serial is null and not sequence_called then
    perform setval('public.image_serial_seq', 1, false);
  else
    perform setval('public.image_serial_seq', greatest(coalesce(max_serial, 0), sequence_serial), true);
  end if;
end;
$$;

create table if not exists public.category_code_counters (
  category_id uuid primary key references public.categories(id) on delete restrict,
  last_serial bigint not null default 0 check (last_serial >= 0)
);

insert into public.category_code_counters (category_id, last_serial)
select category_id, count(*)
from public.images
group by category_id
on conflict (category_id) do update
set last_serial = greatest(public.category_code_counters.last_serial, excluded.last_serial);

with existing_serials as (
  select category_id, coalesce(max(category_serial_number), 0) as last_serial
  from public.images
  group by category_id
), ranked_legacy_images as (
  select image.id,
         coalesce(existing_serials.last_serial, 0) + row_number() over (partition by image.category_id order by image.created_at, image.id) as category_serial
  from public.images as image
  left join existing_serials on existing_serials.category_id = image.category_id
  where image.category_serial_number is null
)
update public.images as image
set category_serial_number = ranked_legacy_images.category_serial
from ranked_legacy_images
where image.id = ranked_legacy_images.id;

insert into public.category_code_counters (category_id, last_serial)
select category_id, max(category_serial_number)
from public.images
group by category_id
on conflict (category_id) do update
set last_serial = greatest(public.category_code_counters.last_serial, excluded.last_serial);

create unique index if not exists idx_images_category_serial
  on public.images(category_id, category_serial_number)
  where category_serial_number is not null;

create or replace function public.next_image_serial()
returns bigint
language plpgsql
as $$
begin
  return nextval('public.image_serial_seq');
end;
$$;

create index if not exists idx_images_category_id on public.images(category_id);
create index if not exists idx_images_created_at on public.images(created_at desc);
create index if not exists idx_images_image_code on public.images(image_code);
create index if not exists idx_images_serial_number on public.images(serial_number);

alter table public.categories enable row level security;
alter table public.images enable row level security;
alter table public.suppliers enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
for select using (true);

drop policy if exists "Public can read images" on public.images;
create policy "Public can read images" on public.images
for select using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories" on public.categories
for all using (auth.jwt() ->> 'role' = 'admin') with check (auth.jwt() ->> 'role' = 'admin');

drop policy if exists "Admins can manage images" on public.images;
create policy "Admins can manage images" on public.images
for all using (auth.jwt() ->> 'role' = 'admin') with check (auth.jwt() ->> 'role' = 'admin');

drop policy if exists "Admins can manage suppliers" on public.suppliers;
create policy "Admins can manage suppliers" on public.suppliers
for all using (auth.jwt() ->> 'role' = 'admin') with check (auth.jwt() ->> 'role' = 'admin');

drop policy if exists "No writes for anonymous users" on public.categories;
create policy "No writes for anonymous users" on public.categories
for insert with check (false);

drop policy if exists "No writes for anonymous users" on public.images;
create policy "No writes for anonymous users" on public.images
for insert with check (false);

drop policy if exists "No writes for anonymous users" on public.suppliers;
create policy "No writes for anonymous users" on public.suppliers
for insert with check (false);

drop policy if exists "No updates for anonymous users" on public.categories;
create policy "No updates for anonymous users" on public.categories
for update using (false);

drop policy if exists "No deletes for anonymous users" on public.categories;
create policy "No deletes for anonymous users" on public.categories
for delete using (false);

drop policy if exists "No updates for anonymous users" on public.images;
create policy "No updates for anonymous users" on public.images
for update using (false);

drop policy if exists "No updates for anonymous users" on public.suppliers;
create policy "No updates for anonymous users" on public.suppliers
for update using (false);

drop policy if exists "No deletes for anonymous users" on public.images;
create policy "No deletes for anonymous users" on public.images
for delete using (false);

drop policy if exists "No deletes for anonymous users" on public.suppliers;
create policy "No deletes for anonymous users" on public.suppliers
for delete using (false);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.category_code_prefix(p_category text)
returns text
language sql
immutable
strict
as $$
  select case p_category
    when 'Rings' then 'R'
    when 'Bangles' then 'B'
    when 'Earrings' then 'E'
    when 'Necklaces' then 'N'
    when 'Jewellery Sets' then 'JS'
    when 'Anklets' then 'A'
    when 'Fashion Jewellery' then 'F'
    when 'Antique Jewellery' then 'AJ'
    when 'Anti-Tarnish Jewellery' then 'AT'
    when 'Other' then 'O'
    else null
  end;
$$;

drop function if exists public.preview_catalog_image_code(text, integer);
drop function if exists public.create_catalog_image(text, text, integer, text);
drop function if exists public.update_catalog_image(uuid, integer, text);

create or replace function public.preview_catalog_image_code(p_category text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  category_key uuid;
  next_category_serial bigint;
begin
  if public.category_code_prefix(p_category) is null then
    raise exception 'Unsupported category';
  end if;

  select id into category_key from public.categories where name = p_category;
  if category_key is null then
    raise exception 'Category not found';
  end if;

  select coalesce(last_serial, 0) + 1 into next_category_serial
  from public.category_code_counters where category_id = category_key;
  next_category_serial := coalesce(next_category_serial, 1);

  return format('TX%s%s', public.category_code_prefix(p_category), next_category_serial);
end;
$$;

create or replace function public.create_catalog_image(
  p_image_url text,
  p_storage_path text,
  p_category text,
  p_original_cost numeric,
  p_retail_cost numeric,
  p_supplier_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  category_key uuid;
  category_serial bigint;
  inserted_image public.images%rowtype;
  supplier_name text;
begin
  if public.category_code_prefix(p_category) is null then
    raise exception 'Unsupported category';
  end if;
  if p_original_cost is null or p_original_cost <= 0 or p_retail_cost is null or p_retail_cost <= 0 then
    raise exception 'Costs must be positive values';
  end if;
  if not exists (select 1 from public.suppliers where id = p_supplier_id) then
    raise exception 'Supplier not found';
  end if;

  select id into category_key from public.categories where name = p_category;
  if category_key is null then
    raise exception 'Category not found';
  end if;

  insert into public.category_code_counters (category_id, last_serial)
  values (category_key, 1)
  on conflict (category_id) do update
    set last_serial = public.category_code_counters.last_serial + 1
  returning last_serial into category_serial;

  insert into public.images (
    image_code, entered_number, serial_number, category_id, category_serial_number,
    image_url, storage_path, original_cost, retail_cost, supplier_id
  ) values (
    format('TX%s%s', public.category_code_prefix(p_category), category_serial),
    category_serial,
    nextval('public.image_serial_seq'),
    category_key,
    category_serial,
    p_image_url,
    p_storage_path,
    p_original_cost,
    p_retail_cost,
    p_supplier_id
  ) returning * into inserted_image;

  select name into supplier_name from public.suppliers where id = p_supplier_id;
  return to_jsonb(inserted_image) || jsonb_build_object(
    'category', p_category,
    'supplier_name', supplier_name
  );
end;
$$;

create or replace function public.update_catalog_image(
  p_image_id uuid,
  p_category text,
  p_original_cost numeric,
  p_retail_cost numeric,
  p_supplier_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_image public.images%rowtype;
  category_key uuid;
  category_serial bigint;
  supplier_name text;
begin
  if public.category_code_prefix(p_category) is null then
    raise exception 'Unsupported category';
  end if;
  if p_original_cost is null or p_original_cost <= 0 or p_retail_cost is null or p_retail_cost <= 0 then
    raise exception 'Costs must be positive values';
  end if;
  if not exists (select 1 from public.suppliers where id = p_supplier_id) then
    raise exception 'Supplier not found';
  end if;

  select * into existing_image from public.images where id = p_image_id for update;
  if not found then
    raise exception 'Image not found';
  end if;

  select id into category_key from public.categories where name = p_category;
  if category_key is null then
    raise exception 'Category not found';
  end if;

  if existing_image.category_id = category_key and existing_image.category_serial_number is not null then
    category_serial := existing_image.category_serial_number;
  else
    insert into public.category_code_counters (category_id, last_serial)
    values (category_key, 1)
    on conflict (category_id) do update
      set last_serial = public.category_code_counters.last_serial + 1
    returning last_serial into category_serial;
  end if;

  update public.images
  set category_id = category_key,
      category_serial_number = category_serial,
      image_code = format('TX%s%s', public.category_code_prefix(p_category), category_serial),
      original_cost = p_original_cost,
      retail_cost = p_retail_cost,
      supplier_id = p_supplier_id
  where id = p_image_id
  returning * into existing_image;

  select name into supplier_name from public.suppliers where id = p_supplier_id;
  return to_jsonb(existing_image) || jsonb_build_object(
    'category', p_category,
    'supplier_name', supplier_name
  );
end;
$$;

revoke all on function public.preview_catalog_image_code(text) from public, anon, authenticated;
revoke all on function public.create_catalog_image(text, text, text, numeric, numeric, uuid) from public, anon, authenticated;
revoke all on function public.update_catalog_image(uuid, text, numeric, numeric, uuid) from public, anon, authenticated;
grant execute on function public.preview_catalog_image_code(text) to service_role;
grant execute on function public.create_catalog_image(text, text, text, numeric, numeric, uuid) to service_role;
grant execute on function public.update_catalog_image(uuid, text, numeric, numeric, uuid) to service_role;

drop trigger if exists images_set_updated_at on public.images;
create trigger images_set_updated_at
before update on public.images
for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public)
values ('jewellery-images', 'jewellery-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read jewellery images" on storage.objects;
create policy "Public can read jewellery images" on storage.objects
for select using (bucket_id = 'jewellery-images');

notify pgrst, 'reload schema';
