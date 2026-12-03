import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  ClipboardList,
} from 'lucide-react';
import {
  formatCOP,
  formatDateTime,
  formatQuantity,
  exportMovementsToCSV,
} from '../lib/formatters';

export default function MovementsTable({ movements, onEdit, onDelete, readOnly = false }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('todos'); // 'todos' | 'ingreso' | 'gasto'
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'todos' && m.type !== typeFilter) return false;
      if (!q) return true;
      return (
        (m.product_name || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q) ||
        (m.note || '').toLowerCase().includes(q)
      );
    });
  }, [movements, search, typeFilter]);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
      {/* Header + filtros */}
      <div className="p-5 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-stone-100 text-stone-700">
            <ClipboardList className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-stone-900">Historial de Movimientos</h2>
            <p className="text-xs text-stone-500">
              {filtered.length} {filtered.length === 1 ? 'registro mostrado' : 'registros mostrados'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Buscador */}
          <div className="relative flex-1 sm:flex-none min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto o nota..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:border-stone-900 outline-none"
            />
          </div>

          {/* Filtro tipo */}
          <div className="inline-flex rounded-xl bg-stone-100 p-1 text-xs font-semibold">
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'ingreso', label: 'Ingresos' },
              { id: 'gasto', label: 'Gastos' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  typeFilter === tab.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Exportar CSV */}
          <button
            type="button"
            onClick={() => exportMovementsToCSV(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-40 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Excel
          </button>
        </div>
      </div>

      {/* Tabla en escritorio */}
      {filtered.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <p className="text-sm font-medium text-stone-500">
            No hay registros que coincidan con los filtros.
          </p>
          <p className="text-xs text-stone-400 mt-1">
            Usa los botones de arriba para registrar un ingreso o un gasto.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/70 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-5">Fecha y Hora</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Producto</th>
                  <th className="py-3 px-4">Cantidad</th>
                  <th className="py-3 px-4 text-right">Valor (COP)</th>
                  <th className="py-3 px-4">Nota</th>
                  {!readOnly && <th className="py-3 px-5 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-stone-50/80 transition">
                    <td className="py-3.5 px-5 text-stone-500 whitespace-nowrap text-xs">
                      {formatDateTime(m.recorded_at)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {m.type === 'ingreso' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          Ingreso
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          Gasto
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-stone-900">{m.product_name}</p>
                      <p className="text-xs text-stone-400">{m.category}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-700 whitespace-nowrap">
                      {formatQuantity(m.quantity, m.unit)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                        m.type === 'ingreso' ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {m.type === 'ingreso' ? '+' : '−'} {formatCOP(m.amount_cop)}
                    </td>
                    <td className="py-3.5 px-4 text-stone-500 text-xs max-w-[220px] truncate">
                      {m.note || <span className="text-stone-300">—</span>}
                    </td>
                    {!readOnly && (
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(m)}
                          title="Editar registro"
                          className="p-2 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 transition cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === m.id}
                          onClick={() => {
                            if (window.confirm(`¿Eliminar este registro de "${m.product_name}"?`)) {
                              handleConfirmDelete(m.id);
                            }
                          }}
                          title="Eliminar registro"
                          className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarjetas en celular */}
          <div className="md:hidden divide-y divide-stone-100">
            {filtered.map((m) => (
              <div key={m.id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      {m.type === 'ingreso' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                          Ingreso
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700">
                          Gasto
                        </span>
                      )}
                      <span className="text-[11px] text-stone-400">
                        {formatDateTime(m.recorded_at)}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-stone-900">{m.product_name}</p>
                    <p className="text-xs text-stone-500">
                      {formatQuantity(m.quantity, m.unit)} · {m.category}
                    </p>
                  </div>
                  <p
                    className={`text-sm font-bold shrink-0 ${
                      m.type === 'ingreso' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {m.type === 'ingreso' ? '+' : '−'} {formatCOP(m.amount_cop)}
                  </p>
                </div>

                {m.note && <p className="text-xs text-stone-500 bg-stone-50 rounded-lg px-2.5 py-1.5">{m.note}</p>}

                {!readOnly && (
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onEdit(m)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 px-2.5 py-1.5 rounded-lg bg-stone-100"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`¿Eliminar este registro de "${m.product_name}"?`)) {
                        handleConfirmDelete(m.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 px-2.5 py-1.5 rounded-lg bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
