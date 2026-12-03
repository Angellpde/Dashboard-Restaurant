-- =====================================================================
-- SEGURIDAD DEL DASHBOARD DE COCINA (Supabase Auth + lista de autorizados)
-- Ejecuta este script completo en el SQL Editor de Supabase.
-- Se puede ejecutar varias veces sin problema.
-- =====================================================================

-- 1. Lista de correos autorizados (solo tú y la empleada).
--    Nadie puede leer ni modificar esta tabla desde la app: solo se edita aquí, en el SQL Editor.
create table if not exists public.kitchen_members (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.kitchen_members enable row level security;
revoke all on public.kitchen_members from anon, authenticated;

-- 👇 CAMBIA ESTOS CORREOS por el tuyo y el de la empleada (los mismos con los que crearás los usuarios)
insert into public.kitchen_members (email) values
  ('CORREO-ADMIN@ejemplo.com'),
  ('CORREO-EMPLEADA@ejemplo.com')
on conflict (email) do nothing;

-- 2. Función que dice si el usuario que hizo login está en la lista de autorizados.
create or replace function public.is_kitchen_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.kitchen_members m
    where lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_kitchen_member() from public, anon;
grant execute on function public.is_kitchen_member() to authenticated;

-- 3. Quitar TODO acceso a los visitantes anónimos (sin login).
revoke all on public.products from anon;
revoke all on public.movements from anon;

-- 4. Los usuarios con login pueden operar, pero solo si están en la lista (lo controlan las políticas).
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.movements to authenticated;

alter table public.products enable row level security;
alter table public.movements enable row level security;

-- 5. Reemplazar las políticas abiertas anteriores por políticas seguras.
drop policy if exists "Acceso total productos" on public.products;
drop policy if exists "Acceso total movimientos" on public.movements;
drop policy if exists "Solo cocina autorizada - productos" on public.products;
drop policy if exists "Solo cocina autorizada - movimientos" on public.movements;

create policy "Solo cocina autorizada - productos"
  on public.products
  for all
  to authenticated
  using (public.is_kitchen_member())
  with check (public.is_kitchen_member());

create policy "Solo cocina autorizada - movimientos"
  on public.movements
  for all
  to authenticated
  using (public.is_kitchen_member())
  with check (public.is_kitchen_member());

-- 6. Límites de tamaño para evitar datos basura o abusivos.
alter table public.products drop constraint if exists products_name_length;
alter table public.products add constraint products_name_length
  check (char_length(name) between 1 and 100);

alter table public.movements drop constraint if exists movements_text_length;
alter table public.movements add constraint movements_text_length
  check (
    char_length(product_name) between 1 and 100
    and char_length(note) <= 500
    and char_length(unit) <= 20
    and char_length(category) <= 60
  );

alter table public.movements drop constraint if exists movements_amount_limit;
alter table public.movements add constraint movements_amount_limit
  check (amount_cop <= 100000000 and quantity <= 1000000);

-- 7. Verificación: debe mostrar tus dos correos.
select email from public.kitchen_members order by email;
