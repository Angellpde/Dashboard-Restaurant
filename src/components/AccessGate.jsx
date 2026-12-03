import React, { useState } from 'react';
import { Lock, UtensilsCrossed } from 'lucide-react';

const SESSION_KEY = 'cocina_dashboard_unlocked_v1';

export function isAccessGranted() {
  const requiredPin = import.meta.env.VITE_ACCESS_PIN?.trim();
  if (!requiredPin) return true;
  return sessionStorage.getItem(SESSION_KEY) === requiredPin;
}

export default function AccessGate({ onUnlocked }) {
  const requiredPin = import.meta.env.VITE_ACCESS_PIN?.trim() || '';
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === requiredPin) {
      sessionStorage.setItem(SESSION_KEY, requiredPin);
      onUnlocked();
    } else {
      setError('Clave incorrecta. Intenta de nuevo.');
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl w-full max-w-sm p-8 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-stone-900 text-white flex items-center justify-center mb-4">
          <UtensilsCrossed className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-stone-900">Control de Cocina</h1>
        <p className="text-sm text-stone-500 mt-1">
          Ingresa la clave compartida para entrar al panel.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3 text-left">
          <div className="relative">
            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Clave de acceso"
              className="w-full rounded-xl border border-stone-300 pl-10 pr-4 py-3 text-sm focus:border-stone-900 outline-none"
              autoFocus
            />
          </div>
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm transition cursor-pointer"
          >
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}
