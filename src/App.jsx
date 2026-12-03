import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  ArrowDownLeft,
  ArrowUpRight,
  LayoutDashboard,
  Package,
  Cloud,
  HardDrive,
  RefreshCw,
  Calendar,
  Eye,
  LogOut,
} from 'lucide-react';
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchMovements,
  createMovement,
  updateMovement,
  deleteMovement,
  isCloudEnabled,
  isDemoMode,
  subscribeToCloudChanges,
  getCurrentSession,
  checkKitchenMembership,
  onAuthChange,
  signOut,
} from './lib/storage';
import SummaryCards from './components/SummaryCards';
import ChartsSection from './components/ChartsSection';
import MovementsTable from './components/MovementsTable';
import MovementModal from './components/MovementModal';
import ProductsManager from './components/ProductsManager';
import CloudConfigModal from './components/CloudConfigModal';
import LoginScreen from './components/LoginScreen';

function filterByDateRange(movements, range, customStart, customEnd) {
  if (range === 'todo') return movements;
  const now = new Date();
  let start = null;
  let end = null;

  if (range === 'hoy') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  } else if (range === '7dias') {
    start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'mes') {
    start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  } else if (range === 'personalizado') {
    if (customStart) start = new Date(`${customStart}T00:00:00`);
    if (customEnd) end = new Date(`${customEnd}T23:59:59.999`);
  }

  return movements.filter((m) => {
    const t = new Date(m.recorded_at).getTime();
    if (start && t < start.getTime()) return false;
    if (end && t > end.getTime()) return false;
    return true;
  });
}

export default function App() {
  const demo = isDemoMode();
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => !demo && isCloudEnabled());
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'productos'

  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState('');

  const [dateRange, setDateRange] = useState(demo ? 'todo' : 'mes'); // 'hoy' | '7dias' | 'mes' | 'todo' | 'personalizado'
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialType, setModalInitialType] = useState('gasto');
  const [editingMovement, setEditingMovement] = useState(null);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [cloudActive, setCloudActive] = useState(() => isCloudEnabled());

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    setCloudActive(isCloudEnabled());
    try {
      const [prods, movs] = await Promise.all([fetchProducts(), fetchMovements()]);
      setProducts(prods);
      setMovements(movs);
    } catch (err) {
      setErrorMsg(
        err?.message ||
          'Error al cargar datos. Revisa la conexión a Supabase o el script SQL.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Con Supabase configurado (y fuera de la demo) se exige login con usuario autorizado.
  const needsLogin = !demo && cloudActive;
  const unlocked = !needsLogin || Boolean(session);

  useEffect(() => {
    if (!needsLogin) {
      setAuthChecking(false);
      return undefined;
    }
    let active = true;
    (async () => {
      let current = await getCurrentSession();
      if (current) {
        const { allowed, transientError } = await checkKitchenMembership();
        if (!allowed && !transientError) {
          await signOut();
          current = null;
        }
      }
      if (active) {
        setSession(current);
        setAuthChecking(false);
      }
    })();
    const unsubscribeAuth = onAuthChange((nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => {
      active = false;
      unsubscribeAuth();
    };
  }, [needsLogin]);

  useEffect(() => {
    if (!unlocked) {
      setProducts([]);
      setMovements([]);
      return undefined;
    }
    loadData();
    const unsubscribe = subscribeToCloudChanges(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [unlocked, loadData]);

  const periodMovements = useMemo(
    () => filterByDateRange(movements, dateRange, customStart, customEnd),
    [movements, dateRange, customStart, customEnd]
  );

  if (authChecking) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center text-sm text-stone-500">
        Verificando sesión...
      </div>
    );
  }

  if (!unlocked) {
    return <LoginScreen onSignedIn={setSession} />;
  }

  const handleSignOut = async () => {
    await signOut();
    setSession(null);
  };

  const openNewModal = (type) => {
    setEditingMovement(null);
    setModalInitialType(type);
    setModalOpen(true);
  };

  const openEditModal = (movement) => {
    setEditingMovement(movement);
    setModalInitialType(movement.type);
    setModalOpen(true);
  };

  const handleSaveMovement = async (payload, editId) => {
    if (editId) {
      await updateMovement(editId, payload);
      showToast('Registro actualizado correctamente.');
    } else {
      await createMovement(payload);
      showToast(
        payload.type === 'ingreso'
          ? 'Ingreso registrado correctamente.'
          : 'Gasto registrado correctamente.'
      );
    }
    await loadData();
  };

  const handleDeleteMovement = async (id) => {
    await deleteMovement(id);
    showToast('Registro eliminado.');
    await loadData();
  };

  const handleCreateProduct = async (payload) => {
    const created = await createProduct(payload);
    showToast(`Producto "${payload.name}" agregado al catálogo.`);
    await loadData();
    return created;
  };

  const handleUpdateProduct = async (id, payload) => {
    await updateProduct(id, payload);
    showToast('Producto actualizado.');
    await loadData();
  };

  const handleDeleteProduct = async (id) => {
    await deleteProduct(id);
    showToast('Producto eliminado del catálogo.');
    await loadData();
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-12">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-white flex items-center justify-center shadow-xs shrink-0">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-stone-900 leading-tight">
                Control de Cocina
              </h1>
              <p className="text-[11px] text-stone-500 hidden sm:block">
                Registro de ingresos y gastos de productos (COP)
              </p>
            </div>
          </div>

          {/* Navegación central */}
          <nav className="hidden md:flex items-center gap-1 bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Panel y Movimientos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('productos')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === 'productos'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Package className="w-4 h-4" />
              Catálogo ({products.length})
            </button>
          </nav>

          {/* Estado conexión y refrescar */}
          <div className="flex items-center gap-2">
            {demo ? (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border bg-sky-50 border-sky-200 text-sky-700"
                title="Demo pública con datos ficticios"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Demo · Solo lectura</span>
              </span>
            ) : (
            <button
              type="button"
              onClick={() => setCloudModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                cloudActive
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
              title="Configurar conexión a la nube"
            >
              {cloudActive ? <Cloud className="w-3.5 h-3.5" /> : <HardDrive className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {cloudActive ? 'Nube en vivo' : 'Modo Local'}
              </span>
            </button>
            )}
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 transition cursor-pointer disabled:opacity-50"
              title="Actualizar datos"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            {session && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 text-xs font-semibold transition cursor-pointer"
                title={`Cerrar sesión (${session.user?.email || ''})`}
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Salir</span>
              </button>
            )}
          </div>
        </div>

        {/* Navegación móvil */}
        <div className="md:hidden border-t border-stone-100 px-4 py-2 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold ${
              activeTab === 'dashboard'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Panel y Movimientos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('productos')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold ${
              activeTab === 'productos'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Catálogo ({products.length})
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {errorMsg && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 font-medium">
            {errorMsg}
          </div>
        )}

        {demo && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-sky-900 flex items-start gap-2.5">
            <Eye className="w-4 h-4 mt-0.5 shrink-0 text-sky-600" />
            <p>
              <strong>Demo de solo lectura.</strong> Los datos son ficticios y no se pueden modificar.
              Puedes explorar los filtros, las gráficas, el historial y exportar a Excel.
            </p>
          </div>
        )}

        {activeTab === 'dashboard' ? (
          <>
            {/* Barra de acciones principales + filtro de fecha */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Botones grandes para la empleada (ocultos en la demo) */}
              {demo ? (
                <div />
              ) : (
              <div className="grid grid-cols-2 sm:flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openNewModal('ingreso')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm shadow-sm transition cursor-pointer"
                >
                  <ArrowDownLeft className="w-5 h-5" />
                  Registrar Ingreso
                </button>
                <button
                  type="button"
                  onClick={() => openNewModal('gasto')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white font-bold text-sm shadow-sm transition cursor-pointer"
                >
                  <ArrowUpRight className="w-5 h-5" />
                  Registrar Gasto
                </button>
              </div>
              )}

              {/* Selector de período */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center bg-white border border-stone-200/80 rounded-xl p-1 shadow-2xs">
                  {[
                    { id: 'hoy', label: 'Hoy' },
                    { id: '7dias', label: '7 días' },
                    { id: 'mes', label: 'Este mes' },
                    { id: 'todo', label: 'Todo' },
                    { id: 'personalizado', label: 'Fechas' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDateRange(opt.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        dateRange === opt.id
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {dateRange === 'personalizado' && (
                  <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-stone-400" />
                    <input
                      type="date"
                      value={customStart}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="outline-none text-stone-700"
                    />
                    <span className="text-stone-400">a</span>
                    <input
                      type="date"
                      value={customEnd}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="outline-none text-stone-700"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Tarjetas de resumen */}
            <SummaryCards movements={periodMovements} />

            {/* Gráficas */}
            <ChartsSection movements={periodMovements} />

            {/* Tabla de historial */}
            <MovementsTable
              movements={periodMovements}
              onEdit={openEditModal}
              onDelete={handleDeleteMovement}
              readOnly={demo}
            />
          </>
        ) : (
          <ProductsManager
            products={products}
            onCreate={handleCreateProduct}
            onUpdate={handleUpdateProduct}
            onDelete={handleDeleteProduct}
            readOnly={demo}
          />
        )}
      </main>

      {/* Modales (no existen en la demo) */}
      {!demo && (
      <MovementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveMovement}
        products={products}
        onQuickAddProduct={handleCreateProduct}
        initialType={modalInitialType}
        editingMovement={editingMovement}
      />
      )}

      {!demo && (
      <CloudConfigModal
        isOpen={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        onReconnected={loadData}
      />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
