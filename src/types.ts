export type OrderStatus = 'preparing' | 'ready' | 'served';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'beverages' | 'snacks' | 'fastfood' | 'desserts';
  isAvailable: boolean;
  stockQuantity?: number; // Current quantity left
  maxStock?: number;      // Maximum threshold for percentage stock alerts
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface StallOffer {
  id: string;
  code: string;
  title: string;
  description: string;
  emoji: string;
  badgeText: string;
  type: 'combo' | 'percentage' | 'flat' | 'quantity_bonus';
  discountValue: number; // For flat discount, percentage value, or combo discount
  isActive: boolean;
}

export interface Order {
  id: string;
  tokenNumber: number;
  customerName: string;
  items: OrderItem[];
  total: number;
  discountApplied?: number;
  appliedOfferId?: string;
  createdAt: string; // ISO string
  readyAt?: string;  // ISO string
  status: OrderStatus;
  notes?: string;
  paymentMethod?: 'UPI' | 'Cash';
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'Milk & Dairy' | 'Spices & Tea' | 'Gas & Charcoal' | 'Utensils' | 'Rent & Utilities' | 'Other';
  date: string; // ISO string
}

export interface CreditSale {
  id: string;
  customerName: string;
  customerPhone?: string;
  amount: number;
  description: string;
  createdAt: string; // ISO string
  status: 'pending' | 'settled';
  settledAt?: string; // ISO string
}

export interface DailyStats {
  totalSales: number;
  ordersCount: number;
  completedCount: number;
  averagePrepTimeSec: number; // calculated in seconds
}
