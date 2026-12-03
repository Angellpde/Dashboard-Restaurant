import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Wallet, Flame } from 'lucide-react';
import { formatCOP } from '../lib/formatters';

export default function SummaryCards({ movements }) {
  const ingresos = movements.filter((m) => m.type === 'ingreso');
  const gastos = movements.filter((m) => m.type === 'gasto');

  const totalIngreso = ingresos.reduce((acc, m) => acc + (Number(m.amount_cop) || 0), 0);
  const totalGasto = gastos.reduce((acc, m) => acc + (Number(m.amount_cop) || 0), 0);
  const balance = totalIngreso - totalGasto;

  const gastoPorProducto = {};
  for (const m of gastos) {
    const key = m.product_name || 'Sin nombre';
    gastoPorProducto[key] = (gastoPorProducto[key] || 0) + (Number(m.amount_cop) || 0);
  }
  const topGastoEntry = Object.entries(gastoPorProducto).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-stone-500">Total Ingresado</span>
          <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
            <ArrowDownLeft className="w-5 h-5" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-stone-900 tracking-tight">
          {formatCOP(totalIngreso)}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          {ingresos.length} {ingresos.length === 1 ? 'registro de ingreso' : 'registros de ingreso'}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-stone-500">Total Gastado</span>
          <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
            <ArrowUpRight className="w-5 h-5" />
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold text-stone-900 tracking-tight">
          {formatCOP(totalGasto)}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          {gastos.length} {gastos.length === 1 ? 'registro de gasto' : 'registros de gasto'}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-stone-500">Diferencia del Período</span>
          <span
            className={`p-2 rounded-xl ${
              balance >= 0 ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            <Wallet className="w-5 h-5" />
          </span>
        </div>
        <p
          className={`mt-3 text-2xl font-bold tracking-tight ${
            balance >= 0 ? 'text-stone-900' : 'text-rose-600'
          }`}
        >
          {formatCOP(balance)}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          Ingresos menos gastos ({movements.length} mov.)
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-stone-500">Mayor Gasto</span>
          <span className="p-2 rounded-xl bg-orange-50 text-orange-600">
            <Flame className="w-5 h-5" />
          </span>
        </div>
        <p className="mt-3 text-xl font-bold text-stone-900 tracking-tight truncate">
          {topGastoEntry ? topGastoEntry[0] : 'Sin gastos aún'}
        </p>
        <p className="mt-1 text-xs text-stone-500">
          {topGastoEntry ? `${formatCOP(topGastoEntry[1])} en este período` : 'Registra un gasto para ver'}
        </p>
      </div>
    </div>
  );
}
