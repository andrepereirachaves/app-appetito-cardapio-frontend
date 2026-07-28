import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Search, Store, ClipboardList, Palette, LayoutDashboard, PhoneCall, Sparkles } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    settings,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    cart,
    setIsCartOpen,
    activeOrder,
  } = useStore();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Banner Bar for Store Info */}
      <div className="bg-slate-900 text-slate-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className={`w-2 h-2 rounded-full ${settings.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              {settings.name} • {settings.isOpen ? 'Aberto Agora' : 'Fechado'}
            </span>
            <span className="hidden md:inline text-slate-400">|</span>
            <span className="hidden md:inline text-slate-300">{settings.openingHours}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span>Pedido Mínimo: R$ {settings.minOrderValue.toFixed(2).replace('.', ',')}</span>
            <span className="hidden sm:inline">•</span>
            <a href={`tel:${settings.phone}`} className="hidden sm:flex items-center gap-1 hover:text-white transition-colors">
              <PhoneCall className="w-3 h-3 text-amber-400" />
              {settings.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('menu')}>
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.name}
              className="w-10 h-10 rounded-xl object-cover border-2 border-amber-400 shadow-xs"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-amber-500 flex items-center justify-center text-white font-bold text-lg shadow-xs">
              {settings.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-slate-900 leading-none">
              {settings.name}
            </h1>
            <p className="text-xs text-slate-500 font-medium truncate max-w-[200px] sm:max-w-xs">
              {settings.tagline}
            </p>
          </div>
        </div>

        {/* Search Bar (Visible when on menu) */}
        {activeTab === 'menu' && (
          <div className="flex-1 max-w-md mx-2 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="O que você quer comer hoje? Ex: Burger, Batata..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-full focus:outline-hidden focus:ring-2 focus:ring-amber-400 transition-all"
              />
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'menu'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-amber-500" />
            <span>Cardápio</span>
          </button>

          <button
            onClick={() => setActiveTab('tracking')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all relative ${
              activeTab === 'tracking'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5 text-red-600" />
            <span>Meus Pedidos</span>
            {activeOrder && (
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping absolute top-1 right-1" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('styleguide')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'styleguide'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-purple-600" />
            <span className="hidden sm:inline">Guia de Estilo</span>
            <span className="sm:hidden">Estilo</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'admin'
                ? 'bg-slate-900 text-amber-400 font-bold shadow-xs'
                : 'hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Painel SaaS</span>
            <span className="sm:hidden">Admin</span>
          </button>
        </nav>

        {/* Cart Trigger Button */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex items-center justify-center p-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold transition-all shadow-xs active:scale-95"
          title="Ver Sacola"
        >
          <ShoppingBag className="w-5 h-5" />
          {totalCartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs">
              {totalCartCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Search Bar */}
      {activeTab === 'menu' && (
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar hambúrguer, pizza, bebida..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 focus:bg-white border border-slate-200 rounded-full focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>
      )}
    </header>
  );
};
