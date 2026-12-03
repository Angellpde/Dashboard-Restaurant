export const CATEGORIES = [
  'Granos y Abarrotes',
  'Carnes y Proteínas',
  'Frutas y Verduras',
  'Lácteos y Huevos',
  'Aceites y Condimentos',
  'Panadería',
  'Bebidas',
  'Aseo Cocina',
  'Otros',
];

export const UNITS = [
  'kg',
  'g',
  'lb',
  'L',
  'ml',
  'und',
  'paq',
  'bolsa',
  'bandeja',
  'caja',
  'lata',
  'botella',
  'atado',
];

export const DEFAULT_PRODUCTS = [
  { id: 'prod-arroz', name: 'Arroz', category: 'Granos y Abarrotes', default_unit: 'kg' },
  { id: 'prod-aceite', name: 'Aceite de cocina', category: 'Aceites y Condimentos', default_unit: 'L' },
  { id: 'prod-huevos', name: 'Huevos', category: 'Lácteos y Huevos', default_unit: 'und' },
  { id: 'prod-leche', name: 'Leche', category: 'Lácteos y Huevos', default_unit: 'L' },
  { id: 'prod-pollo', name: 'Pechuga de pollo', category: 'Carnes y Proteínas', default_unit: 'kg' },
  { id: 'prod-carne', name: 'Carne de res', category: 'Carnes y Proteínas', default_unit: 'kg' },
  { id: 'prod-papa', name: 'Papa', category: 'Frutas y Verduras', default_unit: 'kg' },
  { id: 'prod-cebolla', name: 'Cebolla', category: 'Frutas y Verduras', default_unit: 'kg' },
  { id: 'prod-tomate', name: 'Tomate', category: 'Frutas y Verduras', default_unit: 'kg' },
  { id: 'prod-platano', name: 'Plátano', category: 'Frutas y Verduras', default_unit: 'und' },
  { id: 'prod-azucar', name: 'Azúcar', category: 'Granos y Abarrotes', default_unit: 'kg' },
  { id: 'prod-sal', name: 'Sal', category: 'Aceites y Condimentos', default_unit: 'g' },
  { id: 'prod-cafe', name: 'Café', category: 'Bebidas', default_unit: 'g' },
  { id: 'prod-panela', name: 'Panela', category: 'Granos y Abarrotes', default_unit: 'und' },
  { id: 'prod-pasta', name: 'Pasta', category: 'Granos y Abarrotes', default_unit: 'paq' },
  { id: 'prod-frijol', name: 'Frijol', category: 'Granos y Abarrotes', default_unit: 'kg' },
  { id: 'prod-queso', name: 'Queso', category: 'Lácteos y Huevos', default_unit: 'g' },
  { id: 'prod-mantequilla', name: 'Mantequilla', category: 'Lácteos y Huevos', default_unit: 'g' },
];

// ---------------- DATOS DE LA DEMO PÚBLICA ----------------
// Generador pseudoaleatorio con semilla: la demo muestra siempre datos parecidos y creíbles.
function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Precio de referencia en COP por unidad de cada producto, con cantidades típicas de compra y de uso.
const DEMO_PRICING = {
  'prod-arroz': { price: 4800, buy: [5, 10], use: [0.5, 1.5] },
  'prod-aceite': { price: 11000, buy: [1, 3], use: [0.1, 0.4] },
  'prod-huevos': { price: 650, buy: [15, 30], use: [4, 10] },
  'prod-leche': { price: 4200, buy: [3, 6], use: [0.5, 1.5] },
  'prod-pollo': { price: 16000, buy: [2, 4], use: [0.5, 1.2] },
  'prod-carne': { price: 28000, buy: [1, 3], use: [0.4, 1] },
  'prod-papa': { price: 3200, buy: [3, 6], use: [0.5, 1.5] },
  'prod-cebolla': { price: 3800, buy: [1, 3], use: [0.2, 0.5] },
  'prod-tomate': { price: 4500, buy: [1, 3], use: [0.2, 0.6] },
  'prod-platano': { price: 900, buy: [6, 12], use: [2, 4] },
  'prod-azucar': { price: 4600, buy: [1, 3], use: [0.1, 0.3] },
  'prod-cafe': { price: 38, buy: [250, 500], use: [30, 60] },
  'prod-panela': { price: 3500, buy: [2, 4], use: [1, 1] },
  'prod-pasta': { price: 3300, buy: [2, 5], use: [1, 1] },
  'prod-frijol': { price: 9000, buy: [1, 2], use: [0.3, 0.6] },
  'prod-queso': { price: 32, buy: [250, 500], use: [50, 150] },
};

const DEMO_NOTES_INGRESO = ['Mercado semanal', 'Compra en la plaza', 'Reposición', 'Compra del sábado', ''];
const DEMO_NOTES_GASTO = ['Desayuno', 'Almuerzo del día', 'Cena', 'Preparación de sopa', 'Merienda', ''];

function roundQty(value, unit) {
  if (['und', 'paq', 'g'].includes(unit)) return Math.max(1, Math.round(value));
  return Math.round(value * 10) / 10;
}

export function createDemoMovements(days = 30) {
  const rand = seededRandom(20261203);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const between = ([min, max]) => min + rand() * (max - min);
  const products = DEFAULT_PRODUCTS.filter((p) => DEMO_PRICING[p.id]);
  const movements = [];
  let counter = 0;

  const add = (type, product, dayOffset, hour) => {
    const pricing = DEMO_PRICING[product.id];
    const quantity = roundQty(between(type === 'ingreso' ? pricing.buy : pricing.use), product.default_unit);
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    date.setHours(hour, Math.floor(rand() * 60), 0, 0);
    if (date.getTime() > Date.now()) return;
    counter += 1;
    movements.push({
      id: `demo-${counter}`,
      type,
      product_id: product.id,
      product_name: product.name,
      category: product.category,
      quantity,
      unit: product.default_unit,
      amount_cop: Math.round((quantity * pricing.price) / 100) * 100,
      note: pick(type === 'ingreso' ? DEMO_NOTES_INGRESO : DEMO_NOTES_GASTO),
      recorded_at: date.toISOString(),
    });
  };

  for (let day = days - 1; day >= 0; day -= 1) {
    // Mercado grande cada 7 días y reposiciones pequeñas de vez en cuando
    if (day % 7 === 0) {
      products.filter(() => rand() < 0.7).forEach((p) => add('ingreso', p, day, 8));
    } else if (rand() < 0.3) {
      add('ingreso', pick(products), day, 16);
    }
    // Consumo diario de la cocina
    const usesToday = 3 + Math.floor(rand() * 4);
    for (let i = 0; i < usesToday; i += 1) {
      add('gasto', pick(products), day, pick([7, 12, 13, 18, 19]));
    }
  }

  return movements.sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at));
}

function daysAgo(days, hour = 9, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSampleMovements() {
  return [
    {
      id: 'sample-1',
      type: 'ingreso',
      product_id: 'prod-arroz',
      product_name: 'Arroz',
      category: 'Granos y Abarrotes',
      quantity: 5,
      unit: 'kg',
      amount_cop: 24000,
      note: 'Mercado semanal',
      recorded_at: daysAgo(3, 8, 30),
    },
    {
      id: 'sample-2',
      type: 'ingreso',
      product_id: 'prod-pollo',
      product_name: 'Pechuga de pollo',
      category: 'Carnes y Proteínas',
      quantity: 3,
      unit: 'kg',
      amount_cop: 48000,
      note: 'Compra de proteína',
      recorded_at: daysAgo(3, 8, 45),
    },
    {
      id: 'sample-3',
      type: 'ingreso',
      product_id: 'prod-huevos',
      product_name: 'Huevos',
      category: 'Lácteos y Huevos',
      quantity: 30,
      unit: 'und',
      amount_cop: 19500,
      note: 'Panal AA',
      recorded_at: daysAgo(2, 10, 15),
    },
    {
      id: 'sample-4',
      type: 'gasto',
      product_id: 'prod-pollo',
      product_name: 'Pechuga de pollo',
      category: 'Carnes y Proteínas',
      quantity: 1,
      unit: 'kg',
      amount_cop: 16000,
      note: 'Almuerzo del día',
      recorded_at: daysAgo(2, 12, 0),
    },
    {
      id: 'sample-5',
      type: 'gasto',
      product_id: 'prod-arroz',
      product_name: 'Arroz',
      category: 'Granos y Abarrotes',
      quantity: 1,
      unit: 'kg',
      amount_cop: 4800,
      note: 'Almuerzo y cena',
      recorded_at: daysAgo(1, 11, 30),
    },
    {
      id: 'sample-6',
      type: 'ingreso',
      product_id: 'prod-tomate',
      product_name: 'Tomate',
      category: 'Frutas y Verduras',
      quantity: 2,
      unit: 'kg',
      amount_cop: 9000,
      note: 'Verduras frescas',
      recorded_at: daysAgo(1, 15, 0),
    },
    {
      id: 'sample-7',
      type: 'gasto',
      product_id: 'prod-huevos',
      product_name: 'Huevos',
      category: 'Lácteos y Huevos',
      quantity: 8,
      unit: 'und',
      amount_cop: 5200,
      note: 'Desayuno',
      recorded_at: daysAgo(0, 7, 45),
    },
  ];
}
