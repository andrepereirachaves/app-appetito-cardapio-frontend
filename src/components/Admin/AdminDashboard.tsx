import React from 'react';
import { useStore } from '../../context/StoreContext';
import { OrderManager } from './OrderManager';
import { MenuManager } from './MenuManager';
import { ReportsDashboard } from './ReportsDashboard';
import { IntegrationsHub } from './IntegrationsHub';
import { ClipboardList, Utensils, TrendingUp, Share2, Palette, ShieldCheck } from 'lucide-react';
import { StyleGuide } from '../StyleGuide';

export const AdminDashboard: React.FC = () => {
  const { adminSection, setAdminSection, settings } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 pb-24">
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full">
            Painel SaaS White Label
          </span>
          <h2 className="text-2xl font-black mt-2 tracking-tight">
            Painel de Controle — {settings.name}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gerencie o cardápio, acompanhe pedidos da cozinha em tempo real e personalize a marca.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-2xl border border-slate-700 text-xs">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <div>
            <p className="font-bold text-slate-200">SISTEMA ATIVO</p>
            <p className="text-[10px] text-slate-400">Versão White Label Pro</p>
          </div>
        </div>
      </div>

      {/* Admin Sub-navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 no-scrollbar">
        <button
          onClick={() => setAdminSection('orders')}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap flex items-center gap-2 transition-all ${
            adminSection === 'orders'
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Gestão de Pedidos (Kanban)</span>
        </button>

        <button
          onClick={() => setAdminSection('menu')}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap flex items-center gap-2 transition-all ${
            adminSection === 'menu'
              ? 'bg-amber-400 text-slate-950 shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>Gestão de Cardápio</span>
        </button>

        <button
          onClick={() => setAdminSection('whitelabel')}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap flex items-center gap-2 transition-all ${
            adminSection === 'whitelabel'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Estilo & Identidade Visual</span>
        </button>

        <button
          onClick={() => setAdminSection('reports')}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap flex items-center gap-2 transition-all ${
            adminSection === 'reports'
              ? 'bg-slate-900 text-amber-400 shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Relatórios e Métricas</span>
        </button>

        <button
          onClick={() => setAdminSection('integrations')}
          className={`px-4 py-2.5 rounded-xl font-extrabold text-xs whitespace-nowrap flex items-center gap-2 transition-all ${
            adminSection === 'integrations'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>Integrações API</span>
        </button>
      </div>

      {/* Render Active Admin Section */}
      <div>
        {adminSection === 'orders' && <OrderManager />}
        {adminSection === 'menu' && <MenuManager />}
        {adminSection === 'whitelabel' && <StyleGuide />}
        {adminSection === 'reports' && <ReportsDashboard />}
        {adminSection === 'integrations' && <IntegrationsHub />}
      </div>
    </div>
  );
};
