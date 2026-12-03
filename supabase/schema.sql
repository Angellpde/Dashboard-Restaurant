-- Ejecuta este script en el SQL Editor de tu proyecto en Supabase
-- para crear las tablas del Dashboard de Cocina y activar sincronización en vivo.

-- 1. Tabla de catálogo de productos
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Granos y Abarrotes',
  default_unit text not null default 'kg',
  created_at timestamptz not null default now()
);

-- 2. Tabla de movimientos (ingresos y gastos)
create table if not exists public.movements (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('ingreso', 'gasto')),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  category text not null default 'Otros',
  quantity numeric not null check (quantity > 0),
  unit text not null default 'und',
  amount_cop numeric not null default 0 check (amount_cop >= 0),
  note text not null default '',
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Índices para consultas rápidas por fecha y tipo
create index if not exists idx_movements_recorded_at on public.movements (recorded_at desc);
create index if not exists idx_movements_type on public.movements (type);

-- Permisos explícitos para roles anon y authenticated (requerido en proyectos recientes de Supabase)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.products to anon, authenticated;
grant select, insert, update, delete on public.movements to anon, authenticated;

-- Habilitar RLS con acceso directo para la app (el acceso se protege con la clave de entrada de la app)
alter table public.products enable row level security;
alter table public.movements enable row level security;

drop policy if exists "Acceso total productos" on public.products;
create policy "Acceso total productos"
  on public.products
  for all
  using (true)
  with check (true);

drop policy if exists "Acceso total movimientos" on public.movements;
create policy "Acceso total movimientos"
  on public.movements
  for all
  using (true)
  with check (true);

-- Activar Realtime para que los cambios se vean al instante en otros dispositivos
alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.movements;

-- Productos iniciales de cocina (solo si la tabla está vacía)
insert into public.products (name, category, default_unit)
select * from (values
  ('Arroz', 'Granos y Abarrotes', 'kg'),
  ('Aceite de cocina', 'Aceites y Condimentos', 'L'),
  ('Huevos', 'Lácteos y Huevos', 'und'),
  ('Leche', 'Lácteos y Huevos', 'L'),
  ('Pechuga de pollo', 'Carnes y Proteínas', 'kg'),
  ('Carne de res', 'Carnes y Proteínas', 'kg'),
  ('Papa', 'Frutas y Verduras', 'kg'),
  ('Cebolla', 'Frutas y Verduras', 'kg'),
  ('Tomate', 'Frutas y Verduras', 'kg'),
  ('Plátano', 'Frutas y Verduras', 'und'),
  ('Azúcar', 'Granos y Abarrotes', 'kg'),
  ('Sal', 'Aceites y Condimentos', 'g'),
  ('Café', 'Bebidas', 'g'),
  ('Panela', 'Granos y Abarrotes', 'und'),
  ('Pasta', 'Granos y Abarrotes', 'paq'),
  ('Frijol', 'Granos y Abarrotes', 'kg'),
  ('Queso', 'Lácteos y Huevos', 'g'),
  ('Mantequilla', 'Lácteos y Huevos', 'g')
) as seed(name, category, default_unit)
where not exists (select 1 from public.products limit 1);
