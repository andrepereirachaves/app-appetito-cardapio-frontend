import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { MenuCatalog } from './components/Customer/MenuCatalog';
import { ProductDetailModal } from './components/Customer/ProductDetailModal';
import { CartDrawer } from './components/Customer/CartDrawer';
import { CheckoutModal } from './components/Customer/CheckoutModal';
import { OrderTracking } from './components/Customer/OrderTracking';
import { StyleGuide } from './components/StyleGuide';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { Store, ShieldCheck, Heart, Sparkles } from 'lucide-react';

const AppContent: React.FC = () => {
  const { activeTab, settings, setActiveTab } = useStore();

  return (
    <div className="min-h-screen bg-[var(--bg-color,#fff8f6)] font-sans text-slate-900 flex flex-col justify-between selection:bg-amber-400 selection:text-slate-950">
      {/* Inject Custom CSS from White Label settings if present */}
      {settings.customCss && <style>{settings.customCss}</style>}

      <div>
        <Navbar />

        <main>
          {activeTab === 'menu' && <MenuCatalog />}
          {activeTab === 'tracking' && <OrderTracking />}
          {activeTab === 'styleguide' && <StyleGuide />}
          {activeTab === 'admin' && <AdminDashboard />}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <ProductDetailModal />
      <CartDrawer />
      <CheckoutModal />

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10 px-4 mt-auto border-t border-slate-900">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-6 text-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base tracking-tight">
                {settings.name}
              </span>
              <span className="bg-amber-400 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                SaaS White Label
              </span>
            </div>
            <p className="text-slate-400 max-w-sm">{settings.address} • {settings.cityState}</p>
            <p className="text-slate-400">CNPJ: {settings.cnpj}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-slate-300 font-medium">
            <button onClick={() => setActiveTab('menu')} className="hover:text-amber-400 transition-colors">
              Cardápio
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('tracking')} className="hover:text-amber-400 transition-colors">
              Acompanhar Pedido
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('styleguide')} className="hover:text-amber-400 transition-colors">
              Guia de Estilo
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('admin')} className="hover:text-amber-400 transition-colors font-bold text-amber-400">
              Painel de Gestão
            </button>
          </div>

          <div className="text-right space-y-1">
            <p className="flex items-center gap-1 justify-end text-slate-400">
              Desenvolvido com <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> por
              <span className="font-bold text-white">Appetito SaaS</span>
            </p>
            <p className="text-[10px] text-slate-400">Integração ativa com backend oficial</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
