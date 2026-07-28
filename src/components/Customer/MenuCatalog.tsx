import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Star, Clock, Plus, Flame, Sparkles, Heart, Repeat, ArrowRight, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { Product } from '../../types';

export const MenuCatalog: React.FC = () => {
  const {
    settings,
    categories,
    products,
    selectedCategoryId,
    setSelectedCategoryId,
    searchQuery,
    setSelectedProductForDetail,
    addToCart,
    cart,
    getCartTotal,
    setIsCartOpen,
  } = useStore();

  // Filter products by category & search query
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategoryId === 'all' ||
      selectedCategoryId === '' ||
      product.categoryId === selectedCategoryId;
    const matchesSearch =
      searchQuery.trim() === '' ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && product.isAvailable;
  });

  const featuredProducts = products.filter((p) => p.badge || p.originalPrice);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleProductClick = (product: Product) => {
    if (product.optionGroups && product.optionGroups.length > 0) {
      setSelectedProductForDetail(product);
    } else {
      addToCart(product, 1, []);
    }
  };

  return (
    <div className="pb-28">
      {/* Optional Direct HTML Image Header (White Label HTML image customization feature) */}
      {settings.headerHtmlImageUrl && (
        <div className="max-w-7xl mx-auto px-4 mt-3">
          <img
            src={settings.headerHtmlImageUrl}
            alt="Anúncio do Restaurante"
            className="w-full h-32 sm:h-44 object-cover rounded-2xl shadow-xs"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* Hero Banner Header Section matching screenshot 3 & 4 */}
      <div className="max-w-7xl mx-auto px-4 mt-4">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 shadow-md text-white">
          <img
            src={settings.coverBannerUrl}
            alt={settings.name}
            className="w-full h-48 sm:h-64 object-cover opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-6 flex flex-col justify-end">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-bold mb-2 shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse" />
                  {settings.isOpen ? 'Aberto agora' : 'Fechado'}
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  {settings.name}
                </h2>
                <p className="text-sm text-slate-200 mt-1 flex items-center gap-2">
                  <span>{settings.tagline}</span>
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400" /> 4.9 (120+ avaliações)
                  </span>
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-xl text-xs text-slate-100 flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>25 - 35 min</span>
                </div>
                <span>•</span>
                <span>Entrega R$ {settings.defaultDeliveryFee.toFixed(2).replace('.', ',')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Scrolling Bar */}
      <div className="sticky top-[110px] z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 py-3 mt-6 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          <button
            onClick={() => setSelectedCategoryId('all')}
            className={`px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedCategoryId === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-xs scale-105'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span>Todos</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategoryId === cat.id
                  ? 'bg-amber-500 text-slate-950 shadow-xs scale-105'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-6">
        {/* Special Offers Banner Cards matching screenshot 4 */}
        {selectedCategoryId === 'all' && searchQuery === '' && (
          <section className="mb-8">
            <h3 className="text-lg font-extrabold text-slate-900 mb-3 flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-600" />
              Destaques e Ofertas da Semana
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-amber-500 to-orange-600 p-5 text-white shadow-sm flex items-center justify-between">
                <div className="max-w-[60%]">
                  <span className="inline-block bg-white/20 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mb-1">
                    Oferta do Dia
                  </span>
                  <h4 className="font-extrabold text-lg leading-snug">Combo Família Andorinha</h4>
                  <p className="text-xs text-amber-100 mt-1">2 Burgers + Batata GG + Guaraná 1L</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs line-through text-amber-200">R$ 98,00</span>
                    <span className="text-lg font-black bg-white text-slate-950 px-2.5 py-1 rounded-lg shadow-xs">
                      R$ 79,90
                    </span>
                  </div>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1550547660-d9450f859349?w=300&auto=format&fit=crop&q=80"
                  alt="Combo Família"
                  className="w-28 h-28 object-cover rounded-xl border-2 border-white/30 shadow-md transform rotate-3"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-red-600 to-amber-600 p-5 text-white shadow-sm flex items-center justify-between">
                <div className="max-w-[60%]">
                  <span className="inline-block bg-white/20 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mb-1">
                    Novo Lançamento
                  </span>
                  <h4 className="font-extrabold text-lg leading-snug">Andorinha Tropical</h4>
                  <p className="text-xs text-red-100 mt-1">Blend Angus com Maionese de Manga</p>
                  <div className="mt-3">
                    <button
                      onClick={() => setSelectedProductForDetail(products[0])}
                      className="text-xs font-bold bg-slate-950 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Ver detalhes
                    </button>
                  </div>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80"
                  alt="Andorinha Tropical"
                  className="w-28 h-28 object-cover rounded-xl border-2 border-white/30 shadow-md transform -rotate-3"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="hidden lg:flex relative rounded-2xl overflow-hidden bg-slate-900 p-5 text-white shadow-sm items-center justify-between border border-slate-800">
                <div className="max-w-[60%]">
                  <span className="inline-block bg-amber-400 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded-full mb-1">
                    Entrega Grátis
                  </span>
                  <h4 className="font-extrabold text-lg leading-snug">Frete Grátis nas compras</h4>
                  <p className="text-xs text-slate-300 mt-1">Em pedidos acima de R$ 50,00</p>
                </div>
                <div className="w-16 h-16 rounded-full bg-amber-400/20 flex items-center justify-center text-amber-400">
                  <Sparkles className="w-8 h-8" />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Peça de Novo Quick Repeat Section matching screenshot 3 */}
        {selectedCategoryId === 'all' && searchQuery === '' && (
          <section className="mb-8 bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Repeat className="w-4 h-4 text-amber-600" />
                Peça de novo
              </h3>
              <span className="text-xs text-slate-500 font-semibold cursor-pointer hover:text-amber-600">
                Ver histórico
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.slice(1, 3).map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs flex items-center gap-3 justify-between"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-xs text-slate-900 truncate">{item.name}</h5>
                    <p className="text-xs text-amber-600 font-extrabold mt-0.5">
                      R$ {item.price.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                  <button
                    onClick={() => handleProductClick(item)}
                    className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                  >
                    Repetir
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Products List Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-extrabold text-slate-900">
              {searchQuery
                ? `Resultados para "${searchQuery}"`
                : categories.find((c) => c.id === selectedCategoryId)?.name || 'Os mais pedidos'}
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {filteredProducts.length} itens encontrados
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
              <p className="text-slate-500 font-medium text-sm">
                Nenhum lanche encontrado para esta busca ou categoria.
              </p>
              <button
                onClick={() => {
                  setSelectedCategoryId('all');
                }}
                className="mt-3 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold rounded-xl transition-all"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all p-4 flex flex-col justify-between group"
                >
                  <div>
                    {/* Image & Badge Header */}
                    <div className="relative mb-3 overflow-hidden rounded-xl bg-slate-100 aspect-4/3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      {product.badge && (
                        <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
                          {product.badge}
                        </span>
                      )}
                      <button className="absolute top-2.5 right-2.5 p-1.5 bg-white/80 hover:bg-white text-slate-700 hover:text-red-600 rounded-full backdrop-blur-xs transition-colors">
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Content */}
                    <h4 className="font-extrabold text-base text-slate-900 leading-snug group-hover:text-red-700 transition-colors">
                      {product.name}
                    </h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Footer Price & Add Button */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      {product.originalPrice && (
                        <span className="text-[11px] line-through text-slate-400 block font-medium">
                          R$ {product.originalPrice.toFixed(2).replace('.', ',')}
                        </span>
                      )}
                      <span className="text-lg font-black text-slate-900">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>

                    <button
                      onClick={() => handleProductClick(product)}
                      className="flex items-center gap-1.5 px-4 py-2 bg-amber-400 hover:bg-amber-500 active:scale-95 text-slate-950 font-extrabold text-xs rounded-xl shadow-xs transition-all"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>{product.optionGroups && product.optionGroups.length > 0 ? 'Opções' : 'Adicionar'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Floating Sacola Bar at bottom when cart has items matching screenshot 3 & 4 */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-40 px-4 max-w-md mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-gradient-to-r from-red-600 to-amber-500 text-white font-extrabold py-3.5 px-5 rounded-2xl shadow-xl flex items-center justify-between hover:brightness-110 active:scale-98 transition-all border border-white/20"
          >
            <div className="flex items-center gap-2">
              <div className="bg-white/20 px-2.5 py-1 rounded-lg text-xs font-black">
                {totalCartCount} {totalCartCount === 1 ? 'item' : 'itens'}
              </div>
              <span className="text-sm">Ver Sacola</span>
            </div>
            <div className="flex items-center gap-2 text-base font-black">
              <span>R$ {getCartTotal().toFixed(2).replace('.', ',')}</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
