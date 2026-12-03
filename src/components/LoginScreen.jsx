import React, { useState } from 'react';
import { Lock, Mail, UtensilsCrossed, Loader2 } from 'lucide-react';
import { signInWithPassword, getRememberDevice } from '../lib/storage';

export default function LoginScreen({ onSignedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberDevice, setRememberDevice] = useState(() => getRememberDevice());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await signInWithPassword(email, password, rememberDevice);
      onSignedIn(session);
    } catch (err) {
      setError(err?.message || 'No se pudo iniciar sesión.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl w-full max-w-sm p-8">
        <div className="text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-stone-900 text-white flex items-center justify-center mb-4">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-stone-900">Control de Cocina</h1>
          <p className="text-sm text-stone-500 mt-1">Inicia sesión para entrar al panel.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="Correo electrónico"
              className="w-full rounded-xl border border-stone-300 pl-10 pr-4 py-3 text-sm focus:border-stone-900 outline-none"
              required
              autoFocus
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              placeholder="Contraseña"
              className="w-full rounded-xl border border-stone-300 pl-10 pr-4 py-3 text-sm focus:border-stone-900 outline-none"
              required
            />
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberDevice}
              onChange={(e) => setRememberDevice(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300 accent-stone-900 cursor-pointer"
            />
            <span className="text-xs font-medium text-stone-600">
              Mantener sesión iniciada en este dispositivo
            </span>
          </label>

          {error && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm transition cursor-pointer disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-stone-400">
          ¿Olvidaste la contraseña? Pídele al administrador que la restablezca.
        </p>
      </div>
    </div>
  );
}
