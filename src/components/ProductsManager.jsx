import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X, Package } from 'lucide-react';
import { CATEGORIES, UNITS } from '../lib/defaultData';

export default function ProductsManager({ products, onCreate, onUpdate, onDelete, readOnly = false }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [defaultUnit, setDefaultUnit] = useState('kg');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState(CATEGORIES[0]);
  const [editUnit, setEditUnit] = useState('kg');
  const [search, setSearch] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({ name: name.trim(), category, default_unit: defaultUnit });
      setName('');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setEditName(product.name);
    setEditCategory(product.category || CATEGORIES[0]);
    setEditUnit(product.default_unit || 'und');
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    await onUpdate(id, {
      name: editName.trim(),
      category: editCategory,
      default_unit: editUnit,
    });
    setEditingId(null);
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Formulario agregar producto (oculto en la demo) */}
      {!readOnly && (
      <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
            <Package className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-stone-900">Agregar Producto al Catálogo</h2>
            <p className="text-xs text-stone-500">
              Los productos que agregues aquí aparecerán listos para elegir al registrar ingresos o gastos.
            </p>
          </div>
        </div>

        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del producto (ej: Lentejas, Ajo, Limón)"
            className="md:col-span-5 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-3 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={defaultUnit}
            onChange={(e) => setDefaultUnit(e.target.value)}
            className="md:col-span-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                Unidad: {u}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </button>
        </form>
      </div>
      )}

      {/* Lista de productos */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-stone-900">
              Catálogo Actual ({products.length})
            </h3>
            <p className="text-xs text-stone-500">
              {readOnly
                ? 'Productos que se pueden elegir al registrar ingresos o gastos.'
                : 'Puedes editar el nombre, categoría o unidad por defecto de cualquier producto.'}
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar catálogo..."
            className="sm:w-64 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white px-3.5 py-2 text-sm focus:border-stone-900 outline-none"
          />
        </div>

        <div className="divide-y divide-stone-100">
          {filtered.map((p) => {
            const isEditing = editingId === p.id;
            return (
              <div
                key={p.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/70"
              >
                {isEditing ? (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-stone-900"
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editUnit}
                      onChange={(e) => setEditUnit(e.target.value)}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm outline-none"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-stone-900 text-sm">{p.name}</p>
                    <p className="text-xs text-stone-500">
                      {p.category} · Unidad por defecto:{' '}
                      <span className="font-semibold text-stone-700">{p.default_unit}</span>
                    </p>
                  </div>
                )}

                {!readOnly && (
                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => saveEdit(p.id)}
                        className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                        title="Guardar"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-2 rounded-lg bg-stone-100 text-stone-600 hover:bg-stone-200 cursor-pointer"
                        title="Cancelar"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="p-2 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
                        title="Editar producto"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar "${p.name}" del catálogo?`)) {
                            onDelete(p.id);
                          }
                        }}
                        className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-10 text-center text-sm text-stone-400">
              No se encontraron productos en el catálogo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
