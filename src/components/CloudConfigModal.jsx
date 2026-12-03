import React, { useState } from 'react';
import { X, Cloud, HardDrive, CheckCircle2, Trash2 } from 'lucide-react';
import {
  getSupabaseConfig,
  saveLocalSupabaseConfig,
  clearAllLocalMovements,
} from '../lib/storage';

export default function CloudConfigModal({ isOpen, onClose, onReconnected }) {
  const current = getSupabaseConfig();
  const [url, setUrl] = useState(current.url);
  const [anonKey, setAnonKey] = useState(current.anonKey);

  if (!isOpen) return null;

  const isFromEnv = current.source === 'env';

  const handleSave = (e) => {
    e.preventDefault();
    saveLocalSupabaseConfig(url, anonKey);
    onReconnected();
    onClose();
  };

  const handleDisconnect = () => {
    saveLocalSupabaseConfig('', '');
    setUrl('');
    setAnonKey('');
    onReconnected();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center gap-2">
            {current.source !== 'none' ? (
              <Cloud className="w-5 h-5 text-emerald-600" />
            ) : (
              <HardDrive className="w-5 h-5 text-amber-600" />
            )}
            <h3 className="text-lg font-bold text-stone-900">Conexión y Datos</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {current.source !== 'none' ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 space-y-1">
                <p className="font-bold text-sm">Conectado a la nube (Supabase)</p>
                <p>
                  Todos los registros se sincronizan automáticamente en vivo entre la computadora y tu celular desde cualquier lugar.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 space-y-1.5">
              <p className="font-bold text-sm">Actualmente en Modo Local</p>
              <p>
                Los registros se guardan en este navegador para que puedas usar la app de inmediato. Para ver los datos desde otro dispositivo por internet, conecta tu proyecto gratuito de <strong>Supabase</strong> abajo (o en el archivo <code>.env</code>).
              </p>
            </div>
          )}

          {!isFromEnv && (
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Supabase Project URL
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://tu-proyecto.supabase.co"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Supabase Anon Public Key
                </label>
                <input
                  type="text"
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {current.source === 'local' ? (
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Volver a modo local
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
                >
                  Guardar conexión
                </button>
              </div>
            </form>
          )}

          {current.source === 'none' && (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
              <div className="text-xs text-stone-500">
                ¿Quieres borrar los datos de ejemplo locales y empezar en cero?
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('¿Borrar todos los movimientos locales?')) {
                    await clearAllLocalMovements();
                    onReconnected();
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer shrink-0 ml-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpiar historial
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
