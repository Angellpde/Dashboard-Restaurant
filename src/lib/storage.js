import { createClient } from '@supabase/supabase-js';
import { DEFAULT_PRODUCTS, createSampleMovements, createDemoMovements } from './defaultData';

const LS_PRODUCTS_KEY = 'cocina_dashboard_products_v1';
const LS_MOVEMENTS_KEY = 'cocina_dashboard_movements_v1';
const LS_CONFIG_KEY = 'cocina_dashboard_supabase_cfg_v1';
const LS_REMEMBER_KEY = 'cocina_dashboard_remember_v1';

export function getRememberDevice() {
  try {
    const val = localStorage.getItem(LS_REMEMBER_KEY);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

export function setRememberDevice(remember) {
  try {
    localStorage.setItem(LS_REMEMBER_KEY, remember ? 'true' : 'false');
  } catch {
    // ignore
  }
}

// Adaptador de almacenamiento para Supabase Auth:
// - Si "Mantener sesión iniciada" está activo, guarda en localStorage (sobrevive al cerrar la pestaña/navegador).
// - Si está desactivado, guarda en sessionStorage (se cierra al cerrar la pestaña).
const authStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key) ?? sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      if (getRememberDevice()) {
        localStorage.setItem(key, value);
        sessionStorage.removeItem(key);
      } else {
        sessionStorage.setItem(key, value);
        localStorage.removeItem(key);
      }
    } catch {
      // ignore
    }
  },
  removeItem(key) {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

let supabaseClient = null;
let cachedConfigKey = '';

// ---------------- MODO DEMO (SOLO LECTURA) ----------------
// Con VITE_DEMO_MODE=true la app nunca se conecta a Supabase: muestra datos ficticios
// generados en el navegador y bloquea cualquier escritura.
export function isDemoMode() {
  return import.meta.env.VITE_DEMO_MODE === 'true';
}

const DEMO_READ_ONLY_ERROR = 'Esta es una demo de solo lectura: no se pueden guardar cambios.';
let demoMovementsCache = null;

function assertWritable() {
  if (isDemoMode()) throw new Error(DEMO_READ_ONLY_ERROR);
}

function normalizeSupabaseUrl(rawUrl) {
  return (rawUrl || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

export function getSupabaseConfig() {
  if (isDemoMode()) return { url: '', anonKey: '', source: 'none' };
  const envUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }
  try {
    const raw = localStorage.getItem(LS_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const localUrl = normalizeSupabaseUrl(parsed?.url);
      if (localUrl && parsed?.anonKey) {
        return { url: localUrl, anonKey: parsed.anonKey.trim(), source: 'local' };
      }
    }
  } catch {
    // ignore storage parse error
  }
  return { url: '', anonKey: '', source: 'none' };
}

export function saveLocalSupabaseConfig(url, anonKey) {
  assertWritable();
  if (!url?.trim() || !anonKey?.trim()) {
    localStorage.removeItem(LS_CONFIG_KEY);
  } else {
    localStorage.setItem(
      LS_CONFIG_KEY,
      JSON.stringify({ url: url.trim(), anonKey: anonKey.trim() })
    );
  }
  supabaseClient = null;
  cachedConfigKey = '';
}

export function getSupabaseClient() {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return null;
  const key = `${url}|${anonKey}`;
  if (!supabaseClient || cachedConfigKey !== key) {
    supabaseClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: authStorage,
      },
    });
    cachedConfigKey = key;
  }
  return supabaseClient;
}

export function isCloudEnabled() {
  return Boolean(getSupabaseClient());
}

// ---------------- AUTENTICACIÓN (Supabase Auth) ----------------

function translateAuthError(error) {
  const msg = error?.message || '';
  if (/invalid login credentials/i.test(msg)) return 'Correo o contraseña incorrectos.';
  if (/email not confirmed/i.test(msg)) return 'Este correo aún no está confirmado en Supabase.';
  if (/rate limit|too many/i.test(msg)) return 'Demasiados intentos. Espera unos minutos e intenta de nuevo.';
  if (/fetch|network/i.test(msg)) return 'Sin conexión con el servidor. Revisa tu internet.';
  return msg || 'No se pudo iniciar sesión.';
}

export async function getCurrentSession() {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data?.session || null;
}

// Verifica en la base de datos que el usuario con login esté en la lista de autorizados.
// Devuelve { allowed, transientError } para no cerrar sesión por un corte momentáneo de red.
export async function checkKitchenMembership() {
  const sb = getSupabaseClient();
  if (!sb) return { allowed: false, transientError: false };
  const { data, error } = await sb.rpc('is_kitchen_member');
  if (error) {
    const isNetwork = /fetch|network|timeout|offline/i.test(error.message || '');
    return { allowed: false, transientError: isNetwork };
  }
  return { allowed: data === true, transientError: false };
}

export async function signInWithPassword(email, password, rememberDevice = true) {
  setRememberDevice(rememberDevice);
  const sb = getSupabaseClient();
  if (!sb) throw new Error('La conexión a Supabase no está configurada.');
  const { data, error } = await sb.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw new Error(translateAuthError(error));

  const { allowed } = await checkKitchenMembership();
  if (!allowed) {
    await sb.auth.signOut();
    throw new Error('Este usuario no está autorizado para usar el dashboard de cocina.');
  }
  return data.session;
}

export async function signOut() {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export function onAuthChange(callback) {
  const sb = getSupabaseClient();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

function readLocalProducts() {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS;
}

function writeLocalProducts(products) {
  localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(products));
}

function readLocalMovements() {
  try {
    const raw = localStorage.getItem(LS_MOVEMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const samples = createSampleMovements();
  localStorage.setItem(LS_MOVEMENTS_KEY, JSON.stringify(samples));
  return samples;
}

function writeLocalMovements(movements) {
  localStorage.setItem(LS_MOVEMENTS_KEY, JSON.stringify(movements));
}

function makeLocalId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------- PRODUCTS ----------------

export async function fetchProducts() {
  if (isDemoMode()) {
    return [...DEFAULT_PRODUCTS].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('products')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data || [];
  }
  return readLocalProducts().sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export async function createProduct({ name, category, default_unit }) {
  assertWritable();
  const payload = {
    name: name.trim(),
    category: category || 'Otros',
    default_unit: default_unit || 'und',
  };
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.from('products').insert(payload).select().single();
    if (error) throw error;
    return data;
  }
  const products = readLocalProducts();
  const created = { id: makeLocalId('prod'), ...payload, created_at: new Date().toISOString() };
  writeLocalProducts([...products, created]);
  return created;
}

export async function updateProduct(id, updates) {
  assertWritable();
  const payload = {
    name: updates.name.trim(),
    category: updates.category || 'Otros',
    default_unit: updates.default_unit || 'und',
  };
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('products')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const products = readLocalProducts();
  const next = products.map((p) => (p.id === id ? { ...p, ...payload } : p));
  writeLocalProducts(next);
  return next.find((p) => p.id === id);
}

export async function deleteProduct(id) {
  assertWritable();
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const products = readLocalProducts().filter((p) => p.id !== id);
  writeLocalProducts(products);
  return true;
}

// ---------------- MOVEMENTS ----------------

export async function fetchMovements() {
  if (isDemoMode()) {
    if (!demoMovementsCache) demoMovementsCache = createDemoMovements();
    return demoMovementsCache;
  }
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('movements')
      .select('*')
      .order('recorded_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readLocalMovements().sort(
    (a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
  );
}

export async function createMovement(movement) {
  assertWritable();
  const payload = {
    type: movement.type,
    product_id: movement.product_id || null,
    product_name: movement.product_name.trim(),
    category: movement.category || 'Otros',
    quantity: Number(movement.quantity),
    unit: movement.unit,
    amount_cop: Number(movement.amount_cop) || 0,
    note: (movement.note || '').trim(),
    recorded_at: movement.recorded_at || new Date().toISOString(),
  };
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.from('movements').insert(payload).select().single();
    if (error) throw error;
    return data;
  }
  const movements = readLocalMovements();
  const created = { id: makeLocalId('mov'), ...payload, created_at: new Date().toISOString() };
  writeLocalMovements([created, ...movements]);
  return created;
}

export async function updateMovement(id, movement) {
  assertWritable();
  const payload = {
    type: movement.type,
    product_id: movement.product_id || null,
    product_name: movement.product_name.trim(),
    category: movement.category || 'Otros',
    quantity: Number(movement.quantity),
    unit: movement.unit,
    amount_cop: Number(movement.amount_cop) || 0,
    note: (movement.note || '').trim(),
    recorded_at: movement.recorded_at || new Date().toISOString(),
  };
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from('movements')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const movements = readLocalMovements();
  const next = movements.map((m) => (m.id === id ? { ...m, ...payload } : m));
  writeLocalMovements(next);
  return next.find((m) => m.id === id);
}

export async function deleteMovement(id) {
  assertWritable();
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from('movements').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const movements = readLocalMovements().filter((m) => m.id !== id);
  writeLocalMovements(movements);
  return true;
}

export async function clearAllLocalMovements() {
  assertWritable();
  writeLocalMovements([]);
  return true;
}

export function subscribeToCloudChanges(onChange) {
  const sb = getSupabaseClient();
  if (!sb) return () => {};

  const channel = sb
    .channel('cocina-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'movements' }, () => {
      onChange();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    sb.removeChannel(channel);
  };
}
