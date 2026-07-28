import { Category, Product, Order, StoreSettings, OrderStatus, DailyReport } from '../types';
import { initialCategories, initialProducts, initialOrders, initialStoreSettings } from '../data/mockData';

// Local storage keys
const STORAGE_SETTINGS_KEY = 'appetito_store_settings';
const STORAGE_PRODUCTS_KEY = 'appetito_products';
const STORAGE_CATEGORIES_KEY = 'appetito_categories';
const STORAGE_ORDERS_KEY = 'appetito_orders';

// Helper to initialize local storage if empty
const initStorage = () => {
  if (!localStorage.getItem(STORAGE_SETTINGS_KEY)) {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(initialStoreSettings));
  }
  if (!localStorage.getItem(STORAGE_CATEGORIES_KEY)) {
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(initialCategories));
  }
  if (!localStorage.getItem(STORAGE_PRODUCTS_KEY)) {
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(initialProducts));
  }
  if (!localStorage.getItem(STORAGE_ORDERS_KEY)) {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(initialOrders));
  }
};

initStorage();

export const apiService = {
  // Store Settings (White Label Config)
  getStoreSettings: async (): Promise<StoreSettings> => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) return await res.json();
    } catch {
      // Fallback to local storage
    }
    const data = localStorage.getItem(STORAGE_SETTINGS_KEY);
    return data ? JSON.parse(data) : initialStoreSettings;
  },

  updateStoreSettings: async (settings: StoreSettings): Promise<StoreSettings> => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const updated = await res.json();
        localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(updated));
        return updated;
      }
    } catch {
      // Fallback
    }
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  },

  // Categories
  getCategories: async (): Promise<Category[]> => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    const data = localStorage.getItem(STORAGE_CATEGORIES_KEY);
    return data ? JSON.parse(data) : initialCategories;
  },

  saveCategories: async (categories: Category[]): Promise<Category[]> => {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categories),
      });
      if (res.ok) {
        const updated = await res.json();
        localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(updated));
        return updated;
      }
    } catch {
      // Fallback
    }
    localStorage.setItem(STORAGE_CATEGORIES_KEY, JSON.stringify(categories));
    return categories;
  },

  // Products
  getProducts: async (): Promise<Product[]> => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    const data = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    return data ? JSON.parse(data) : initialProducts;
  },

  saveProduct: async (product: Product): Promise<Product> => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const saved = await res.json();
        return saved;
      }
    } catch {
      // Fallback
    }
    const products = await apiService.getProducts();
    const index = products.findIndex((p) => p.id === product.id);
    let updatedProducts: Product[];
    if (index >= 0) {
      updatedProducts = [...products];
      updatedProducts[index] = product;
    } else {
      updatedProducts = [product, ...products];
    }
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(updatedProducts));
    return product;
  },

  deleteProduct: async (productId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch {
      // Fallback
    }
    const products = await apiService.getProducts();
    const filtered = products.filter((p) => p.id !== productId);
    localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(filtered));
    return true;
  },

  // Orders
  getOrders: async (): Promise<Order[]> => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    const data = localStorage.getItem(STORAGE_ORDERS_KEY);
    return data ? JSON.parse(data) : initialOrders;
  },

  getOrderById: async (orderId: string): Promise<Order | null> => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    const orders = await apiService.getOrders();
    return orders.find((o) => o.id === orderId || o.displayNumber === orderId || o.displayNumber === `#${orderId}`) || null;
  },

  createOrder: async (orderData: Omit<Order, 'id' | 'displayNumber' | 'createdAt' | 'status'>): Promise<Order> => {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const newOrder: Order = {
      ...orderData,
      id: `ord-${randomNum}`,
      displayNumber: `#${randomNum}`,
      status: 'received',
      paymentStatus: orderData.paymentMethod === 'pix' || orderData.paymentMethod === 'credit' ? 'paid' : 'pending',
      createdAt: new Date().toISOString(),
      estimatedTime: '25 - 40 min',
      remainingMinutes: 30,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const orders = await apiService.getOrders();
    const updated = [newOrder, ...orders];
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(updated));
    return newOrder;
  },

  updateOrderStatus: async (orderId: string, status: OrderStatus): Promise<Order | null> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }

    const orders = await apiService.getOrders();
    const index = orders.findIndex((o) => o.id === orderId || o.displayNumber === orderId);
    if (index >= 0) {
      orders[index].status = status;
      if (status === 'delivering' && !orders[index].driver) {
        orders[index].driver = {
          name: 'Carlos Oliveira',
          rating: 4.9,
          vehicle: 'Honda Biz (ABC-1234)',
          plate: 'ABC-1234',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          phone: '(11) 97777-8888',
        };
      }
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
      return orders[index];
    }
    return null;
  },

  // Analytics Report Generator
  getDailyReport: async (): Promise<DailyReport> => {
    const orders = await apiService.getOrders();
    const validOrders = orders.filter((o) => o.status !== 'cancelled');

    const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = validOrders.length;
    const averageTicket = orderCount > 0 ? totalSales / orderCount : 0;
    const deliveryCount = validOrders.filter((o) => o.deliveryType === 'delivery').length;
    const takeoutCount = validOrders.filter((o) => o.deliveryType === 'takeout').length;

    // Payment method breakdown
    const paymentMap: Record<string, number> = {};
    validOrders.forEach((o) => {
      const label = o.paymentMethod === 'pix' ? 'Pix Instantâneo' : o.paymentMethod === 'credit' ? 'Cartão Online' : 'Pagar na Entrega';
      paymentMap[label] = (paymentMap[label] || 0) + o.total;
    });

    const salesByPayment = Object.entries(paymentMap).map(([method, total]) => ({ method, total }));

    // Top products
    const productCountMap: Record<string, { count: number; total: number }> = {};
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        const name = item.product.name;
        if (!productCountMap[name]) {
          productCountMap[name] = { count: 0, total: 0 };
        }
        productCountMap[name].count += item.quantity;
        productCountMap[name].total += item.itemTotalPrice;
      });
    });

    const topProducts = Object.entries(productCountMap)
      .map(([name, data]) => ({ name, count: data.count, total: data.total }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Hourly sales mock graph
    const hourlySales = [
      { hour: '11h', sales: 120.00, orders: 2 },
      { hour: '12h', sales: 480.50, orders: 8 },
      { hour: '13h', sales: 620.00, orders: 11 },
      { hour: '14h', sales: 210.00, orders: 4 },
      { hour: '18h', sales: 340.00, orders: 6 },
      { hour: '19h', sales: 890.00, orders: 15 },
      { hour: '20h', sales: 1120.00, orders: 18 },
      { hour: '21h', sales: 740.00, orders: 12 },
      { hour: '22h', sales: 310.00, orders: 5 },
    ];

    return {
      date: new Date().toLocaleDateString('pt-BR'),
      totalSales,
      orderCount,
      averageTicket,
      deliveryCount,
      takeoutCount,
      topProducts,
      salesByPayment,
      hourlySales,
    };
  }
};
