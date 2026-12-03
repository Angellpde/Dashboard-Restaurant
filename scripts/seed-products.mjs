// Carga el catálogo inicial de productos en Supabase (solo si la tabla está vacía).
// Uso: node scripts/seed-products.mjs
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { DEFAULT_PRODUCTS } from '../src/lib/defaultData.js';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

const url = (env.VITE_SUPABASE_URL || '').replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const key = env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env');
  process.exit(1);
}

const sb = createClient(url, key);
const { data: existing, error: readError } = await sb.from('products').select('id').limit(1);
if (readError) {
  console.error('Error leyendo productos:', readError.message);
  process.exit(1);
}
if (existing.length > 0) {
  console.log('La tabla products ya tiene datos. No se insertó nada.');
  process.exit(0);
}

const rows = DEFAULT_PRODUCTS.map(({ name, category, default_unit }) => ({ name, category, default_unit }));
const { data, error } = await sb.from('products').insert(rows).select('name');
if (error) {
  console.error('Error insertando productos:', error.message);
  process.exit(1);
}
console.log(`Insertados ${data.length} productos:`, data.map((p) => p.name).join(', '));
