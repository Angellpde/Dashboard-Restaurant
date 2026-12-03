import React, { useEffect, useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, Plus } from 'lucide-react';
import { CATEGORIES, UNITS } from '../lib/defaultData';
import { formatCOP, toLocalDateTimeInput } from '../lib/formatters';

export default function MovementModal({
  isOpen,
  onClose,
  onSave,
  products,
  onQuickAddProduct,
  initialType = 'gasto',
  editingMovement = null,
}) {
  const [type, setType] = useState(initialType);
  const [productId, setProductId] = useState('');
  const [customProductMode, setCustomProductMode] = useState(false);
  const [customProductName, setCustomProductName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('kg');
  const [amountCop, setAmountCop] = useState('');
  const [recordedAt, setRecordedAt] = useState(toLocalDateTimeInput());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingMovement) {
      setType(editingMovement.type);
      const matched = products.find(
        (p) => p.id === editingMovement.product_id || p.name === editingMovement.product_name
      );
      if (matched) {
        setProductId(matched.id);
        setCustomProductMode(false);
        setCustomProductName('');
      } else {
        setProductId('');
        setCustomProductMode(true);
        setCustomProductName(editingMovement.product_name || '');
      }
      setCategory(editingMovement.category || CATEGORIES[0]);
      setQuantity(String(editingMovement.quantity ?? '1'));
      setUnit(editingMovement.unit || 'und');
      setAmountCop(String(editingMovement.amount_cop ?? ''));
      setRecordedAt(toLocalDateTimeInput(editingMovement.recorded_at));
      setNote(editingMovement.note || '');
    } else {
      setType(initialType);
      const first = products[0];
      setProductId(first?.id || '');
      setCustomProductMode(products.length === 0);
      setCustomProductName('');
      setCategory(first?.category || CATEGORIES[0]);
      setQuantity('1');
      setUnit(first?.default_unit || 'kg');
      setAmountCop('');
      setRecordedAt(toLocalDateTimeInput());
      setNote('');
    }
  }, [isOpen, editingMovement, initialType, products]);

  if (!isOpen) return null;

  const handleProductChange = (newId) => {
    if (newId === '__new__') {
      setCustomProductMode(true);
      setProductId('');
      return;
    }
    setCustomProductMode(false);
    setProductId(newId);
    const found = products.find((p) => p.id === newId);
    if (found) {
      setUnit(found.default_unit || 'und');
      setCategory(found.category || 'Otros');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const qtyNum = Number(String(quantity).replace(',', '.'));
    if (!qtyNum || qtyNum <= 0) {
      setError('Ingresa una cantidad válida mayor a 0.');
      return;
    }

    const amountNum = amountCop === '' ? 0 : Number(String(amountCop).replace(/[^0-9.]/g, ''));
    if (Number.isNaN(amountNum) || amountNum < 0) {
      setError('El valor en pesos debe ser un número válido.');
      return;
    }

    let finalProductId = productId || null;
    let finalProductName = '';
    let finalCategory = category;

    if (customProductMode) {
      if (!customProductName.trim()) {
        setError('Escribe el nombre del producto.');
        return;
      }
      finalProductName = customProductName.trim();
    } else {
      const selected = products.find((p) => p.id === productId);
      if (!selected) {
        setError('Selecciona un producto de la lista.');
        return;
      }
      finalProductName = selected.name;
      finalCategory = selected.category || category;
    }

    setSaving(true);
    try {
      // Si la empleada escribió un producto nuevo, lo guardamos también en el catálogo
      if (customProductMode && onQuickAddProduct) {
        const existing = products.find(
          (p) => p.name.toLowerCase() === finalProductName.toLowerCase()
        );
        if (existing) {
          finalProductId = existing.id;
          finalProductName = existing.name;
        } else {
          const created = await onQuickAddProduct({
            name: finalProductName,
            category: finalCategory,
            default_unit: unit,
          });
          if (created?.id) finalProductId = created.id;
        }
      }

      await onSave(
        {
          type,
          product_id: finalProductId,
          product_name: finalProductName,
          category: finalCategory,
          quantity: qtyNum,
          unit,
          amount_cop: amountNum,
          note: note.trim(),
          recorded_at: new Date(recordedAt).toISOString(),
        },
        editingMovement?.id || null
      );
      onClose();
    } catch (err) {
      setError(err?.message || 'No se pudo guardar el registro.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h3 className="text-lg font-bold text-stone-900">
            {editingMovement ? 'Editar Registro' : 'Nuevo Registro de Cocina'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Selector Ingreso / Gasto */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('ingreso')}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm border-2 transition cursor-pointer ${
                type === 'ingreso'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              Ingreso (Entró)
            </button>
            <button
              type="button"
              onClick={() => setType('gasto')}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm border-2 transition cursor-pointer ${
                type === 'gasto'
                  ? 'border-rose-500 bg-rose-50 text-rose-700'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              Gasto (Se usó)
            </button>
          </div>

          {/* Producto */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-stone-700">Producto</label>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomProductMode(!customProductMode);
                    if (customProductMode && products[0]) {
                      handleProductChange(products[0].id);
                    }
                  }}
                  className="text-xs font-medium text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {customProductMode ? 'Elegir del catálogo' : 'Producto nuevo'}
                </button>
              )}
            </div>

            {!customProductMode ? (
              <select
                value={productId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 outline-none"
                required
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category})
                  </option>
                ))}
                <option value="__new__">+ Agregar otro producto nuevo...</option>
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Ej: Cilantro, Ajo, Limón..."
                  value={customProductName}
                  onChange={(e) => setCustomProductName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 outline-none"
                  required
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Cantidad y Unidad */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Cantidad</label>
              <input
                type="number"
                step="any"
                min="0.01"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Ej: 2.5"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Unidad</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Valor en COP */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-stone-700">Valor en pesos (COP)</label>
              {amountCop !== '' && !Number.isNaN(Number(amountCop)) && (
                <span className="text-xs font-semibold text-emerald-700">
                  {formatCOP(amountCop)}
                </span>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 font-semibold text-sm">
                $
              </span>
              <input
                type="number"
                min="0"
                step="100"
                value={amountCop}
                onChange={(e) => setAmountCop(e.target.value)}
                placeholder="Ej: 15000 (opcional si solo es cantidad)"
                className="w-full rounded-xl border border-stone-300 pl-8 pr-3.5 py-2.5 text-sm focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 outline-none"
              />
            </div>
          </div>

          {/* Fecha y hora */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">Fecha y hora</label>
            <input
              type="datetime-local"
              value={recordedAt}
              onChange={(e) => setRecordedAt(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
              required
            />
          </div>

          {/* Nota */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
              Nota <span className="font-normal text-stone-400">(opcional)</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej: Para el almuerzo, mercado del sábado..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-900 outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-xs transition cursor-pointer disabled:opacity-60 ${
                type === 'ingreso'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {saving
                ? 'Guardando...'
                : editingMovement
                  ? 'Guardar cambios'
                  : type === 'ingreso'
                    ? 'Guardar Ingreso'
                    : 'Guardar Gasto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
