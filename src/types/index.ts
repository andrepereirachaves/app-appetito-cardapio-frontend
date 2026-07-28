export type OrderStatus = 'received' | 'preparing' | 'delivering' | 'completed' | 'cancelled';

export type PaymentMethod = 'credit' | 'pix' | 'delivery_cash' | 'delivery_card';

export type DeliveryType = 'delivery' | 'takeout';

export interface OptionItem {
  id: string;
  name: string;
  price: number;
  maxQuantity?: number;
}

export interface OptionGroup {
  id: string;
  title: string;
  description?: string;
  required: boolean;
  minSelections?: number;
  maxSelections?: number;
  type: 'radio' | 'checkbox';
  options: OptionItem[];
}

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  badge?: string; // 'Mais Vendido', 'Novo', 'Oferta do Dia', 'Destaque'
  isAvailable: boolean;
  optionGroups?: OptionGroup[];
}

export interface Category {
  id: string;
  name: string;
  iconName?: string;
  order: number;
}

export interface SelectedOption {
  groupId: string;
  groupTitle: string;
  optionId: string;
  optionName: string;
  price: number;
  quantity: number;
}

export interface CartItem {
  cartItemId: string;
  product: Product;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
  itemTotalPrice: number;
}

export interface DeliveryAddress {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode?: string;
}

export interface DriverInfo {
  name: string;
  rating: number;
  vehicle: string;
  plate: string;
  avatarUrl: string;
  phone: string;
}

export interface Order {
  id: string;
  displayNumber: string; // e.g. #88219
  customerName: string;
  customerPhone: string;
  deliveryType: DeliveryType;
  address?: DeliveryAddress;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  couponCode?: string;
  customerNotes?: string;
  estimatedTime: string; // e.g. "12:45 - 13:00"
  remainingMinutes: number;
  createdAt: string;
  driver?: DriverInfo;
}

export interface StoreSettings {
  id: string;
  name: string;
  tagline: string;
  cnpj: string;
  phone: string;
  address: string;
  cityState: string;
  isOpen: boolean;
  openingHours: string;
  minOrderValue: number;
  defaultDeliveryFee: number;
  
  // White Label Visual Branding
  primaryColor: string; // e.g. '#b40303' or '#F47500'
  secondaryColor: string; // e.g. '#ffc72e'
  accentColor: string; // e.g. '#202020'
  backgroundColor: string; // e.g. '#fff8f6'
  
  logoUrl: string;
  coverBannerUrl: string;
  headerHtmlImageUrl?: string; // Direct image link for HTML header
  footerHtmlImageUrl?: string; // Direct image link for HTML footer
  
  // Custom CSS Injection (White Label Advanced feature)
  customCss?: string;
  
  // Integration Settings
  backendApiUrl: string; // e.g. 'https://github.com/anpecha/app-appetito-cardapio-backend'
  iFoodIntegrationEnabled: boolean;
  whatsAppNotificationsEnabled: boolean;
  printerAutoPrint: boolean;
}

export interface DailyReport {
  date: string;
  totalSales: number;
  orderCount: number;
  averageTicket: number;
  deliveryCount: number;
  takeoutCount: number;
  topProducts: { name: string; count: number; total: number }[];
  salesByPayment: { method: string; total: number }[];
  hourlySales: { hour: string; sales: number; orders: number }[];
}
