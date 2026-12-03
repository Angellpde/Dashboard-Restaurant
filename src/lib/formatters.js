export function formatCOP(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatNumber(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatQuantity(quantity, unit) {
  return `${formatNumber(quantity)} ${unit}`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function toLocalDateTimeInput(dateInput = new Date()) {
  const date = new Date(dateInput);
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getDateKey(isoString) {
  const date = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function exportMovementsToCSV(movements, filePrefix = 'control-cocina') {
  const headers = [
    'Fecha y Hora',
    'Tipo',
    'Producto',
    'Categoría',
    'Cantidad',
    'Unidad',
    'Valor (COP)',
    'Nota',
  ];

  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/\r?\n/g, ' ');
    if (str.includes(';') || str.includes('"')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = movements.map((m) => [
    formatDateTime(m.recorded_at),
    m.type === 'ingreso' ? 'Ingreso' : 'Gasto',
    m.product_name,
    m.category || 'Otros',
    String(m.quantity).replace('.', ','),
    m.unit,
    Math.round(Number(m.amount_cop) || 0),
    m.note || '',
  ]);

  const totalIngresos = movements
    .filter((m) => m.type === 'ingreso')
    .reduce((acc, m) => acc + (Number(m.amount_cop) || 0), 0);
  const totalGastos = movements
    .filter((m) => m.type === 'gasto')
    .reduce((acc, m) => acc + (Number(m.amount_cop) || 0), 0);

  rows.push([]);
  rows.push(['RESUMEN', '', '', '', '', 'Total Ingresos (COP)', Math.round(totalIngresos), '']);
  rows.push(['RESUMEN', '', '', '', '', 'Total Gastos (COP)', Math.round(totalGastos), '']);
  rows.push(['RESUMEN', '', '', '', '', 'Diferencia (COP)', Math.round(totalIngresos - totalGastos), '']);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCell).join(';')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = getDateKey(new Date().toISOString());
  link.href = url;
  link.setAttribute('download', `${filePrefix}-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
