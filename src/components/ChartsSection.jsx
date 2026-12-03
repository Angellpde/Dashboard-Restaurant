import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { formatCOP, formatShortDate, getDateKey } from '../lib/formatters';

const PIE_COLORS = [
  '#e11d48',
  '#ea580c',
  '#d97706',
  '#059669',
  '#0284c7',
  '#7c3aed',
  '#57534e',
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur border border-stone-200 rounded-xl shadow-lg p-3 text-xs">
      {label && <p className="font-semibold text-stone-800 mb-1.5">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-stone-600">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.fill }}
              />
              {entry.name}:
            </span>
            <span className="font-semibold text-stone-900">{formatCOP(entry.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChartsSection({ movements }) {
  const [breakdownMode, setBreakdownMode] = useState('producto'); // 'producto' | 'categoria'
  const [breakdownType, setBreakdownType] = useState('gasto'); // 'gasto' | 'ingreso'

  const dailyData = useMemo(() => {
    const byDay = {};
    for (const m of movements) {
      const key = getDateKey(m.recorded_at);
      if (!byDay[key]) {
        byDay[key] = {
          dateKey: key,
          label: formatShortDate(m.recorded_at),
          Ingresos: 0,
          Gastos: 0,
        };
      }
      if (m.type === 'ingreso') {
        byDay[key].Ingresos += Number(m.amount_cop) || 0;
      } else {
        byDay[key].Gastos += Number(m.amount_cop) || 0;
      }
    }
    return Object.values(byDay)
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-14);
  }, [movements]);

  const breakdownData = useMemo(() => {
    const totals = {};
    for (const m of movements) {
      if (m.type !== breakdownType) continue;
      const key = breakdownMode === 'producto' ? m.product_name : m.category || 'Otros';
      totals[key] = (totals[key] || 0) + (Number(m.amount_cop) || 0);
    }
    const sorted = Object.entries(totals)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    if (sorted.length <= 6) return sorted;
    const top5 = sorted.slice(0, 5);
    const restSum = sorted.slice(5).reduce((acc, item) => acc + item.value, 0);
    return [...top5, { name: 'Otros', value: restSum }];
  }, [movements, breakdownMode, breakdownType]);

  const totalBreakdown = breakdownData.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Gráfica de barras por día */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-stone-100 text-stone-700">
              <BarChart3 className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-stone-900">Ingresos vs. Gastos por Día</h2>
              <p className="text-xs text-stone-500">Comparativa en pesos colombianos (COP)</p>
            </div>
          </div>
        </div>

        {dailyData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-stone-400">
            No hay movimientos en este período para graficar.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#78716c', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#78716c', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 1000000
                      ? `$${(v / 1000000).toFixed(1)}M`
                      : v >= 1000
                        ? `$${Math.round(v / 1000)}k`
                        : `$${v}`
                  }
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="Ingresos" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="Gastos" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Gráfica de distribución */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-stone-100 text-stone-700">
              <PieChartIcon className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Distribución de {breakdownType === 'gasto' ? 'Gastos' : 'Ingresos'}
              </h2>
              <p className="text-xs text-stone-500">Top {breakdownMode === 'producto' ? 'productos' : 'categorías'}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={breakdownType}
              onChange={(e) => setBreakdownType(e.target.value)}
              className="text-xs font-medium bg-stone-100 hover:bg-stone-200/70 text-stone-700 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            >
              <option value="gasto">Gastos</option>
              <option value="ingreso">Ingresos</option>
            </select>
            <select
              value={breakdownMode}
              onChange={(e) => setBreakdownMode(e.target.value)}
              className="text-xs font-medium bg-stone-100 hover:bg-stone-200/70 text-stone-700 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
            >
              <option value="producto">Por producto</option>
              <option value="categoria">Por categoría</option>
            </select>
          </div>
        </div>

        {breakdownData.length === 0 ? (
          <div className="flex-1 min-h-60 flex items-center justify-center text-sm text-stone-400">
            No hay {breakdownType === 'gasto' ? 'gastos' : 'ingresos'} con valor en COP en este período.
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdownData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {breakdownData.map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {breakdownData.map((item, idx) => {
                const pct = totalBreakdown > 0 ? Math.round((item.value / totalBreakdown) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="text-stone-700 font-medium truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-stone-400">{pct}%</span>
                      <span className="font-semibold text-stone-900">{formatCOP(item.value)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
