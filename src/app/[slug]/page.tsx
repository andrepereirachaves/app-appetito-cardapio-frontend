'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchCatalog } from '@/lib/api';
import type { CatalogData, Product } from '@/lib/types';
import { useCartStore } from '@/store/use-cart-store';
import { useWhiteLabel } from '@/hooks/use-white-label';
import { RestaurantHeader } from '@/components/menu/restaurant-header';
import { CategoryTabs } from '@/components/menu/category-tabs';
import { ProductCard } from '@/components/menu/product-card';
import { CartFloatingButton } from '@/components/menu/cart-floating-button';
import { ProductOptionsModal } from '@/components/menu/product-options-modal';
import { CartDrawer } from '@/components/menu/cart-drawer';
import { StoreClosed } from '@/components/menu/store-closed';
import { getStoreStatus } from '@/lib/opening-hours';

export default function MenuPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const setRestaurant = useCartStore((s) => s.setRestaurant);

  useWhiteLabel(data?.restaurant ?? null);

  useEffect(() => {
    if (!slug) return;
    fetchCatalog(slug)
      .then((d) => {
        setData(d);
        setRestaurant(d.restaurant.slug, d.restaurant.name);
        if (d.categories.length > 0) setActiveCategory(d.categories[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug, setRestaurant]);

  if (loading) {
    return (
      <div className="menu-state-screen min-h-[100dvh] flex items-center justify-center bg-surface-page">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-action-primary border-t-transparent animate-spin" />
          <p className="text-sm text-text-muted font-medium">Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="menu-state-screen min-h-[100dvh] flex flex-col items-center justify-center gap-4 p-8 bg-surface-page">
        <div className="w-16 h-16 rounded-full bg-surface-subtle flex items-center justify-center">
          <svg className="w-8 h-8 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <div className="text-center">
          <h1 className="text-lg font-bold text-text-primary font-display">Cardápio indisponível</h1>
          <p className="text-text-secondary text-sm mt-1">{error || 'Restaurante não encontrado'}</p>
        </div>
      </div>
    );
  }

  const { restaurant, categories, products } = data;

  const storeStatus = getStoreStatus(restaurant);
  const isOpen = storeStatus.isOpen;
  const orderingDisabled = storeStatus.known && !storeStatus.isOpen;

  const searching = searchQuery.trim().length > 0;
  const filteredProducts = products.filter((p) => {
    // Buscando, procura em todas as categorias; sem busca, só na ativa.
    const matchesCategory = searching
      ? true
      : activeCategory
        ? p.category_id === activeCategory
        : true;
    const matchesSearch = searching
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="menu-page min-h-[100dvh] bg-surface-page pb-24">
      <RestaurantHeader
        restaurant={restaurant}
        isOpen={isOpen}
        statusLabel={storeStatus.known ? storeStatus.label : undefined}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {orderingDisabled && (
        <div role="alert" className="bg-status-error/10 border-b border-status-error/20">
          <div className="max-w-2xl mx-auto px-4 py-2.5">
            <p className="text-xs font-semibold text-status-error text-center">
              Estamos fechados no momento e não estamos aceitando pedidos.
              {storeStatus.todayLabel ? ` Horário de hoje: ${storeStatus.todayLabel}.` : ''}
              {' '}Você ainda pode ver o cardápio e os preços.
            </p>
          </div>
        </div>
      )}

      {restaurant.announcement && restaurant.announcement_active && (
        <div className="menu-announcement bg-action-primary-subtle border-b border-action-primary/20">
          <div className="max-w-2xl mx-auto px-4 py-2.5">
            <p className="text-xs font-medium text-text-primary text-center">
              {restaurant.announcement}
            </p>
          </div>
        </div>
      )}

      <div className="menu-body">
      <div className="menu-tabs-wrap sticky top-0 z-20 bg-surface-page/95 backdrop-blur-sm border-b border-border-subtle">
        <div className="max-w-2xl mx-auto">
          <CategoryTabs
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>
      </div>

      <main className="menu-main max-w-2xl mx-auto">
        {searchQuery.trim() && (
          <div className="menu-search-summary px-4 pt-3 flex items-center justify-between">
            <span className="text-xs text-text-secondary font-medium">
              Buscando por &ldquo;<strong className="text-text-primary">{searchQuery}</strong>&rdquo; ({filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'itens'})
            </span>
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold text-action-primary-text hover:underline"
            >
              Limpar busca
            </button>
          </div>
        )}

        <div className="menu-list px-4 space-y-3 pt-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onRequestCustomize={setModalProduct} orderingDisabled={orderingDisabled} />
          ))}
          {filteredProducts.length === 0 && (
            <div className="menu-empty text-center py-12 bg-surface-card rounded-2xl border border-border-subtle my-4">
              <p className="text-text-muted text-sm font-medium">Nenhum produto encontrado.</p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-xs font-bold text-action-primary-text hover:underline"
                >
                  Limpar busca e ver todos
                </button>
              )}
            </div>
          )}
        </div>
      </main>
      </div>

      <CartFloatingButton onOpenCart={() => setCartOpen(true)} />

      <ProductOptionsModal
        product={modalProduct}
        open={modalProduct !== null}
        onClose={() => setModalProduct(null)}
        orderingDisabled={orderingDisabled}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        orderingDisabled={orderingDisabled}
      />

      {orderingDisabled && <StoreClosed restaurant={restaurant} status={storeStatus} />}
    </div>
  );
}

