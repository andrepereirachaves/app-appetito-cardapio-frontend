import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Palette, Type, MousePointerClick, FileText, CheckCircle, Image, Sparkles, Save, RotateCcw, Link2, Code } from 'lucide-react';

export const StyleGuide: React.FC = () => {
  const { settings, updateSettings } = useStore();

  const [primaryColor, setPrimaryColor] = useState(settings.primaryColor || '#b40303');
  const [secondaryColor, setSecondaryColor] = useState(settings.secondaryColor || '#ffc72e');
  const [accentColor, setAccentColor] = useState(settings.accentColor || '#202020');
  const [backgroundColor, setBackgroundColor] = useState(settings.backgroundColor || '#fff8f6');

  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [coverBannerUrl, setCoverBannerUrl] = useState(settings.coverBannerUrl || '');
  const [headerHtmlImageUrl, setHeaderHtmlImageUrl] = useState(settings.headerHtmlImageUrl || '');
  const [customCss, setCustomCss] = useState(settings.customCss || '');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveBranding = async () => {
    await updateSettings({
      ...settings,
      primaryColor,
      secondaryColor,
      accentColor,
      backgroundColor,
      logoUrl,
      coverBannerUrl,
      headerHtmlImageUrl,
      customCss,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetDefaults = () => {
    setPrimaryColor('#b40303');
    setSecondaryColor('#ffc72e');
    setAccentColor('#202020');
    setBackgroundColor('#fff8f6');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-10 pb-28">
      {/* Page Title Header matching screenshot 2 */}
      <div className="border-l-4 border-red-600 pl-4 py-1">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          Appetito SaaS White Label Studio
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          Guia de Estilo & Personalização Visual
        </h2>
        <p className="text-xs text-slate-600 mt-2 leading-relaxed max-w-2xl">
          Referência visual e padrões de interface para o SaaS de gestão de restaurantes Appetito.
          Consistência visual baseada na identidade clássica do setor alimentício. Personalize cores, logos e adicione links diretos de imagens HTML para transformar completamente a marca do seu estabelecimento.
        </p>
      </div>

      {/* Control Bar */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-bold">Personalize o Tema da sua Plataforma em Tempo Real</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefaults}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar Padrão
          </button>
          <button
            onClick={handleSaveBranding}
            className="px-4 py-1.5 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-xs transition-all"
          >
            <Save className="w-4 h-4" />
            Salvar Identidade
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          <span>Configurações visuais do White Label salvas com sucesso no sistema!</span>
        </div>
      )}

      {/* 1. Paleta de Cores matching screenshot 2 */}
      <section className="space-y-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Palette className="w-5 h-5 text-red-600" />
          1. Paleta de Cores do Estabelecimento
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Vermelho McDonald's / Primary */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div
              className="h-24 rounded-xl shadow-inner border border-black/10 transition-colors"
              style={{ backgroundColor: primaryColor }}
            />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">Vermelho Primário</h4>
              <p className="text-[10px] text-slate-400 font-mono">{primaryColor}</p>
              <p className="text-[11px] text-slate-500 mt-1">Cor primária para alertas e branding.</p>
            </div>
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-full h-8 rounded-lg cursor-pointer border border-slate-200"
            />
          </div>

          {/* Amarelo Dourado / Secondary */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div
              className="h-24 rounded-xl shadow-inner border border-black/10 transition-colors"
              style={{ backgroundColor: secondaryColor }}
            />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">Amarelo Dourado</h4>
              <p className="text-[10px] text-slate-400 font-mono">{secondaryColor}</p>
              <p className="text-[11px] text-slate-500 mt-1">Ações principais e destaque visual.</p>
            </div>
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              className="w-full h-8 rounded-lg cursor-pointer border border-slate-200"
            />
          </div>

          {/* Cinza Escuro / Neutral Dark */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div
              className="h-24 rounded-xl shadow-inner border border-black/10 transition-colors"
              style={{ backgroundColor: accentColor }}
            />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">Cinza Escuro</h4>
              <p className="text-[10px] text-slate-400 font-mono">{accentColor}</p>
              <p className="text-[11px] text-slate-500 mt-1">Texto principal e contraste.</p>
            </div>
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-full h-8 rounded-lg cursor-pointer border border-slate-200"
            />
          </div>

          {/* Soft Surface Background */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div
              className="h-24 rounded-xl shadow-inner border border-black/10 transition-colors"
              style={{ backgroundColor: backgroundColor }}
            />
            <div>
              <h4 className="font-extrabold text-sm text-slate-900">Branco Quente / Fundo</h4>
              <p className="text-[10px] text-slate-400 font-mono">{backgroundColor}</p>
              <p className="text-[11px] text-slate-500 mt-1">Fundos, cards e leve contraste.</p>
            </div>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-full h-8 rounded-lg cursor-pointer border border-slate-200"
            />
          </div>
        </div>
      </section>

      {/* 2. Tipografia matching screenshot 2 */}
      <section className="space-y-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Type className="w-5 h-5 text-red-600" />
          2. Tipografia & Hierarquia
        </h3>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-32">
              HEADLINE 1
            </span>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex-1">
              Gerencie seu Negócio
            </h1>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-32">
              HEADLINE 2
            </span>
            <h2 className="text-2xl font-bold text-slate-900 flex-1">
              Pratos Populares
            </h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-32 mt-1">
              CORPO
            </span>
            <p className="text-sm text-slate-600 flex-1 leading-relaxed">
              Otimize o fluxo do seu restaurante com ferramentas inteligentes de gestão de pedidos e estoque. Appetito é a solução definitiva para o seu delivery.
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-32">
              LEGENDA
            </span>
            <span className="text-xs text-slate-400 flex-1">
              Última atualização: 15 de Outubro às 14:30
            </span>
          </div>
        </div>
      </section>

      {/* 3. Botões matching screenshot 2 */}
      <section className="space-y-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <MousePointerClick className="w-5 h-5 text-red-600" />
          3. Componentes de Botões
        </h3>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-center">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
              PRIMÁRIO (AMARELO)
            </span>
            <button
              style={{ backgroundColor: secondaryColor }}
              className="w-full py-3 px-4 font-extrabold text-slate-950 text-xs rounded-xl shadow-2xs hover:brightness-105"
            >
              Novo Pedido
            </button>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
              SECUNDÁRIO (VERMELHO)
            </span>
            <button
              style={{ backgroundColor: primaryColor }}
              className="w-full py-3 px-4 font-extrabold text-white text-xs rounded-xl shadow-2xs hover:brightness-105"
            >
              Cancelar
            </button>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
              GHOST
            </span>
            <button className="w-full py-3 px-4 font-bold text-slate-700 bg-white border border-slate-300 text-xs rounded-xl hover:bg-slate-50">
              Configurações
            </button>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">
              DESATIVADO
            </span>
            <button disabled className="w-full py-3 px-4 font-bold text-slate-400 bg-slate-100 text-xs rounded-xl cursor-not-allowed">
              Salvar Alterações
            </button>
          </div>
        </div>
      </section>

      {/* 4. Direct Links & Custom HTML Images matching screenshot 2 */}
      <section className="space-y-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <Link2 className="w-5 h-5 text-red-600" />
          4. Links Diretos de Imagens HTML e Personalização da Marca
        </h3>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <p className="text-xs text-slate-600">
            Adicione URLs diretas de imagens hospedadas na web para personalizar o logotipo, banner de capa e anúncios visuais em HTML.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">URL do Logo do Restaurante</label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://exemplo.com/logo.png"
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">URL do Banner de Capa</label>
              <input
                type="text"
                value={coverBannerUrl}
                onChange={(e) => setCoverBannerUrl(e.target.value)}
                placeholder="https://exemplo.com/banner.jpg"
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Link de Imagem Direta HTML (Banner Anúncio do Topo)
              </label>
              <input
                type="text"
                value={headerHtmlImageUrl}
                onChange={(e) => setHeaderHtmlImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1 flex items-center gap-1.5">
                <Code className="w-4 h-4 text-purple-600" />
                Injeção de CSS Personalizado (Custom White Label CSS)
              </label>
              <textarea
                rows={3}
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                placeholder="/* Ex: .store-title { text-transform: uppercase; } */"
                className="w-full text-xs font-mono p-3 bg-slate-900 text-amber-300 rounded-xl focus:outline-hidden"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleSaveBranding}
              className="px-6 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-xs"
            >
              Aplicar Alterações Visuais
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
