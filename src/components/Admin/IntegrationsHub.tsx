import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Share2, MessageSquare, Database, CheckCircle2, RefreshCw, ExternalLink, ShieldCheck, Zap } from 'lucide-react';

export const IntegrationsHub: React.FC = () => {
  const { settings, updateSettings } = useStore();

  const [backendUrl, setBackendUrl] = useState(
    settings.backendApiUrl || 'https://github.com/anpecha/app-appetito-cardapio-backend'
  );
  const [iFoodEnabled, setIFoodEnabled] = useState(settings.iFoodIntegrationEnabled ?? true);
  const [whatsAppEnabled, setWhatsAppEnabled] = useState(settings.whatsAppNotificationsEnabled ?? true);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(settings.printerAutoPrint ?? true);

  const [isSaved, setIsSaved] = useState(false);

  const handleSaveIntegrations = async () => {
    await updateSettings({
      ...settings,
      backendApiUrl: backendUrl,
      iFoodIntegrationEnabled: iFoodEnabled,
      whatsAppNotificationsEnabled: whatsAppEnabled,
      printerAutoPrint: autoPrintEnabled,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">Integração com Delivery & Backend</h3>
            <p className="text-xs text-slate-500">Conectores para iFood, WhatsApp e API de Backend customizada</p>
          </div>
        </div>

        <button
          onClick={handleSaveIntegrations}
          className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-xs"
        >
          Salvar Conexões
        </button>
      </div>

      {isSaved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Configurações de integração atualizadas!</span>
        </div>
      )}

      {/* Backend API Integration */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-purple-600" />
            <h4 className="font-extrabold text-sm text-slate-900">Consumo da API de Backend</h4>
          </div>
          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
            Conectado
          </span>
        </div>

        <p className="text-xs text-slate-600">
          A plataforma consome e otimiza as requisições para o backend oficial Appetito hospedado em:
        </p>

        <div className="flex gap-2">
          <input
            type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            className="flex-1 text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-purple-900"
          />
          <a
            href={backendUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl flex items-center gap-1 text-xs font-bold"
          >
            <ExternalLink className="w-4 h-4" />
            <span>GitHub</span>
          </a>
        </div>
      </div>

      {/* iFood & Delivery Systems Integration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-600" />
              <h4 className="font-extrabold text-sm text-slate-900">Integração iFood Delivery API</h4>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={iFoodEnabled}
                onChange={(e) => setIFoodEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
          <p className="text-xs text-slate-500">
            Sincroniza automaticamente pedidos do iFood diretamente no Kanban do Appetito.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-600" />
              <h4 className="font-extrabold text-sm text-slate-900">Notificações por WhatsApp</h4>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={whatsAppEnabled}
                onChange={(e) => setWhatsAppEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>
          <p className="text-xs text-slate-500">
            Envia link de acompanhamento em tempo real diretamente para o WhatsApp do cliente.
          </p>
        </div>
      </div>
    </div>
  );
};
