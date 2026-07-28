import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Category, Order, StoreSettings, CartItem, OrderStatus, SelectedOption } from '../types';
import { apiService } from '../services/api';

interface StoreContextType {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  activeOrder: Order | null;
  activeTab: 'menu' | 'tracking' | 'styleguide' | 'admin';
  adminSection: 'orders' | 'menu' | 'whitelabel' | 'reports' | 'integrations';
  searchQuery: string;
  selectedCategoryId: string;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  selectedProductForDetail: Product | null;
  audioAlertsEnabled: boolean;
  
  // Actions
  setActiveTab: (tab: 'menu' | 'tracking' | 'styleguide' | 'admin') => void;
  setAdminSection: (section: 'orders' | 'menu' | 'whitelabel' | 'reports' | 'integrations') => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategoryId: (catId: string) => void;
  setIsCartOpen: (open: boolean) => void;
  setIsCheckoutOpen: (open: boolean) => void;
  setSelectedProductForDetail: (product: Product | null) => void;
  setAudioAlertsEnabled: (enabled: boolean) => void;
  
  // Cart operations
  addToCart: (product: Product, quantity: number, selectedOptions: SelectedOption[], notes?: string) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;

  // Order operations
  placeOrder: (orderData: Parameters<typeof apiService.createOrder>[0]) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  trackOrder: (orderId: string) => Promise<void>;
  setActiveOrder: (order: Order | null) => void;

  // Admin & Settings
  updateSettings: (newSettings: StoreSettings) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  reloadAll: () => Promise<void>;
  playBeepSound: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>({
    id: 'store-andorinha',
    name: 'Andorinha Food',
    tagline: 'Especialista em Churrasco & Burgers Gourmet',
    cnpj: '12.345.678/0001-90',
    phone: '(11) 98765-4321',
    address: 'Av. Paulista, 1000 - Bela Vista',
    cityState: 'São Paulo - SP',
    isOpen: true,
    openingHours: 'Aberto das 11:30 às 23:30',
    minOrderValue: 15.0,
    defaultDeliveryFee: 7.0,
    primaryColor: '#b40303',
    secondaryColor: '#ffc72e',
    accentColor: '#202020',
    backgroundColor: '#fff8f6',
    logoUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=150&auto=format&fit=crop&q=80',
    coverBannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
    headerHtmlImageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80',
    footerHtmlImageUrl: '',
    backendApiUrl: 'https://github.com/anpecha/app-appetito-cardapio-backend',
    iFoodIntegrationEnabled: true,
    whatsAppNotificationsEnabled: true,
    printerAutoPrint: true,
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const [activeTab, setActiveTab] = useState<'menu' | 'tracking' | 'styleguide' | 'admin'>('menu');
  const [adminSection, setAdminSection] = useState<'orders' | 'menu' | 'whitelabel' | 'reports' | 'integrations'>('orders');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<Product | null>(null);
  const [audioAlertsEnabled, setAudioAlertsEnabled] = useState(true);

  // Load initial data
  const reloadAll = async () => {
    const s = await apiService.getStoreSettings();
    setSettings(s);
    const c = await apiService.getCategories();
    setCategories(c);
    const p = await apiService.getProducts();
    setProducts(p);
    const o = await apiService.getOrders();
    setOrders(o);

    // Default tracking order to the first one if available
    if (o.length > 0 && !activeOrder) {
      setActiveOrder(o[0]);
    }
  };

  useEffect(() => {
    reloadAll();
  }, []);

  // Update root CSS Variables dynamically according to White Label settings
  useEffect(() => {
    if (settings) {
      document.documentElement.style.setProperty('--primary-color', settings.primaryColor || '#b40303');
      document.documentElement.style.setProperty('--secondary-color', settings.secondaryColor || '#ffc72e');
      document.documentElement.style.setProperty('--accent-color', settings.accentColor || '#202020');
      document.documentElement.style.setProperty('--bg-color', settings.backgroundColor || '#fff8f6');
    }
  }, [settings]);

  // Sound generator using Web Audio API for zero-dependency audio alerts
  const playBeepSound = () => {
    if (!audioAlertsEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.15); // A5
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {
      // Audio context block handling
    }
  };

  // Cart operations
  const addToCart = (product: Product, quantity: number, selectedOptions: SelectedOption[], notes?: string) => {
    const optionsTotal = selectedOptions.reduce((sum, opt) => sum + opt.price * opt.quantity, 0);
    const itemTotalPrice = (product.price + optionsTotal) * quantity;
    const cartItemId = `${product.id}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    const newItem: CartItem = {
      cartItemId,
      product,
      quantity,
      selectedOptions,
      notes,
      itemTotalPrice,
    };

    setCart((prev) => [...prev, newItem]);
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            const singleUnitPrice = item.itemTotalPrice / item.quantity;
            return {
              ...item,
              quantity: newQty,
              itemTotalPrice: singleUnitPrice * newQty,
            };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.itemTotalPrice, 0);
  };

  // Order operations
  const placeOrder = async (orderData: Parameters<typeof apiService.createOrder>[0]) => {
    const created = await apiService.createOrder(orderData);
    setOrders((prev) => [created, ...prev]);
    setActiveOrder(created);
    clearCart();
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setActiveTab('tracking');
    playBeepSound();
    return created;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const updated = await apiService.updateOrderStatus(orderId, status);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      if (activeOrder && activeOrder.id === updated.id) {
        setActiveOrder(updated);
      }
      playBeepSound();
    }
  };

  const trackOrder = async (orderId: string) => {
    const order = await apiService.getOrderById(orderId);
    if (order) {
      setActiveOrder(order);
      setActiveTab('tracking');
    }
  };

  // Admin & Settings
  const updateSettings = async (newSettings: StoreSettings) => {
    const updated = await apiService.updateStoreSettings(newSettings);
    setSettings(updated);
  };

  const saveProduct = async (product: Product) => {
    const saved = await apiService.saveProduct(product);
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
  };

  const deleteProduct = async (productId: string) => {
    await apiService.deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        products,
        orders,
        cart,
        activeOrder,
        activeTab,
        adminSection,
        searchQuery,
        selectedCategoryId,
        isCartOpen,
        isCheckoutOpen,
        selectedProductForDetail,
        audioAlertsEnabled,

        setActiveTab,
        setAdminSection,
        setSearchQuery,
        setSelectedCategoryId,
        setIsCartOpen,
        setIsCheckoutOpen,
        setSelectedProductForDetail,
        setAudioAlertsEnabled,

        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartTotal,

        placeOrder,
        updateOrderStatus,
        trackOrder,
        setActiveOrder,

        updateSettings,
        saveProduct,
        deleteProduct,
        reloadAll,
        playBeepSound,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
