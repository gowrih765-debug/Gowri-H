import { MenuItem, Order, StallOffer, Expense, CreditSale } from './types';

export const INITIAL_MENU: MenuItem[] = [
  // Beverages
  { id: 'm1', name: 'Special Cutting Masala Chai', price: 15, category: 'beverages', isAvailable: true, stockQuantity: 150, maxStock: 200 },
  { id: 'm2', name: 'Elaichi Ginger Tea', price: 20, category: 'beverages', isAvailable: true, stockQuantity: 85, maxStock: 100 },
  { id: 'm3', name: 'Rich Filter Coffee', price: 25, category: 'beverages', isAvailable: true, stockQuantity: 8, maxStock: 80 }, // LOW
  { id: 'm4', name: 'Fresh Mint Lime Soda', price: 35, category: 'beverages', isAvailable: true, stockQuantity: 42, maxStock: 120 },
  { id: 'm5', name: 'Sweet Alphonso Mango Lassi', price: 50, category: 'beverages', isAvailable: true, stockQuantity: 6, maxStock: 50 }, // LOW
  
  // Snacks
  { id: 'm6', name: 'Crispy Samosa (2 pcs)', price: 30, category: 'snacks', isAvailable: true, stockQuantity: 14, maxStock: 100 }, // LOW
  { id: 'm7', name: 'Classic Street Vada Pav', price: 25, category: 'snacks', isAvailable: true, stockQuantity: 32, maxStock: 100 },
  { id: 'm8', name: 'Spicy Potato Wedges', price: 40, category: 'snacks', isAvailable: true, stockQuantity: 25, maxStock: 60 },
  
  // Fastfood
  { id: 'm9', name: 'Steamed Veg Momos (6 pcs)', price: 60, category: 'fastfood', isAvailable: true, stockQuantity: 38, maxStock: 80 },
  { id: 'm10', name: 'Paneer Schezwan Burger', price: 75, category: 'fastfood', isAvailable: true, stockQuantity: 18, maxStock: 50 },
  { id: 'm11', name: 'Butter Masala Dosa', price: 80, category: 'fastfood', isAvailable: true, stockQuantity: 4, maxStock: 40 }, // LOW
  { id: 'm12', name: 'Cheese Grilled Sandwich', price: 65, category: 'fastfood', isAvailable: true, stockQuantity: 21, maxStock: 50 },
  
  // Desserts
  { id: 'm13', name: 'Hot Gulab Jamun (2 pcs)', price: 35, category: 'desserts', isAvailable: true, stockQuantity: 3, maxStock: 60 }, // CRITICAL
  { id: 'm14', name: 'Kulfi Ice Cream Stick', price: 30, category: 'desserts', isAvailable: true, stockQuantity: 45, maxStock: 100 }
];

export const INITIAL_OFFERS: StallOffer[] = [
  {
    id: 'off_1',
    code: 'CHAI_COMBO',
    title: 'The Classic Tea & Samosa Combo',
    description: 'Get any tea/coffee and Samosa or Vada Pav, get a flat ₹10 combo discount instantly.',
    emoji: '☕🥟',
    badgeText: 'FAVORITE COMBO',
    type: 'combo',
    discountValue: 10,
    isActive: true
  },
  {
    id: 'off_2',
    code: 'CHAI_4_DOZEN',
    title: 'Happy Hour: Cutting Tea Crew Deal',
    description: 'Buying tea for the whole office or family? Order 4 or more beverages and get ₹15 off!',
    emoji: '🥛🔥',
    badgeText: 'BUY 4 SPECIAl',
    type: 'quantity_bonus',
    discountValue: 15,
    isActive: true
  },
  {
    id: 'off_3',
    code: 'RAIN_10',
    title: 'Monsoon Rain Fry Special',
    description: 'Deep fried items taste better when it pours! Flat 10% off of all sizzling Snacks and Hot Fastfood.',
    emoji: '🌧️🍽️',
    badgeText: 'RAINY DAY 10% OFF',
    type: 'percentage',
    discountValue: 10,
    isActive: true
  },
  {
    id: 'off_4',
    code: 'STREET_PRIDE',
    title: 'Street Worker & Driver Respect',
    description: 'Flat ₹5 off on any order to honor local daily wage workers, delivery captains, and cleaners.',
    emoji: '👋❤️',
    badgeText: 'RESPECT FLAT ₹5',
    type: 'flat',
    discountValue: 5,
    isActive: true
  }
];

// Helper to create date relative to now
const offsetDateMinutes = (minutesAgo: number): string => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d.toISOString();
};

export const SEED_ORDERS: Order[] = [
  {
    id: 'o_seed_1',
    tokenNumber: 101,
    customerName: 'Aarav Sharma',
    items: [
      { menuItem: INITIAL_MENU[0], quantity: 2 }, // Chai
      { menuItem: INITIAL_MENU[5], quantity: 1 }  // Samosa
    ],
    total: 60,
    createdAt: offsetDateMinutes(45),
    readyAt: offsetDateMinutes(38),
    status: 'served',
    notes: 'Less Sugar in Tea',
    paymentMethod: 'UPI'
  },
  {
    id: 'o_seed_2',
    tokenNumber: 102,
    customerName: 'Priya Patel',
    items: [
      { menuItem: INITIAL_MENU[4], quantity: 1 }, // Mango Lassi
      { menuItem: INITIAL_MENU[10], quantity: 1 } // Masala Dosa
    ],
    total: 130,
    createdAt: offsetDateMinutes(30),
    readyAt: offsetDateMinutes(18),
    status: 'served',
    paymentMethod: 'UPI'
  },
  {
    id: 'o_seed_3',
    tokenNumber: 103,
    customerName: 'Rahul Verma',
    items: [
      { menuItem: INITIAL_MENU[6], quantity: 2 }, // Vada Pav
      { menuItem: INITIAL_MENU[1], quantity: 1 }  // Ginger Tea
    ],
    total: 70,
    createdAt: offsetDateMinutes(22),
    readyAt: offsetDateMinutes(14),
    status: 'served',
    notes: 'Extra Spicy Chutney',
    paymentMethod: 'Cash'
  },
  {
    id: 'o_seed_4',
    tokenNumber: 104,
    customerName: 'Sneha Rao',
    items: [
      { menuItem: INITIAL_MENU[8], quantity: 1 }, // Momos
      { menuItem: INITIAL_MENU[3], quantity: 1 }  // Lime Soda
    ],
    total: 95,
    createdAt: offsetDateMinutes(15),
    readyAt: offsetDateMinutes(5),
    status: 'ready',
    paymentMethod: 'UPI'
  },
  {
    id: 'o_seed_5',
    tokenNumber: 105,
    customerName: 'Vikram Singh',
    items: [
      { menuItem: INITIAL_MENU[0], quantity: 3 }, // Chai
      { menuItem: INITIAL_MENU[12], quantity: 1 } // Gulab Jamun
    ],
    total: 80,
    createdAt: offsetDateMinutes(8),
    status: 'preparing',
    paymentMethod: 'Cash'
  },
  {
    id: 'o_seed_6',
    tokenNumber: 106,
    customerName: 'Neha Deshmukh',
    items: [
      { menuItem: INITIAL_MENU[11], quantity: 1 } // Sandwich
    ],
    total: 65,
    createdAt: offsetDateMinutes(3),
    status: 'preparing',
    notes: 'No mayonnaise',
    paymentMethod: 'UPI'
  }
];

// Grounded default daily expenses (essential raw ingredients bought in bulk)
export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    title: 'Amul Taaza Milk (15 Litres)',
    amount: 900,
    category: 'Milk & Dairy',
    date: new Date().toISOString()
  },
  {
    id: 'exp_2',
    title: 'Chai Pati & Assam CTC Tea Dust (2kg)',
    amount: 450,
    category: 'Spices & Tea',
    date: new Date().toISOString()
  },
  {
    id: 'exp_3',
    title: 'Commercial LPG Gas Cylinder Refill',
    amount: 1150,
    category: 'Gas & Charcoal',
    date: new Date(Date.now() - 24 * 3600 * 1000).toISOString() // 1 day ago
  },
  {
    id: 'exp_4',
    title: 'Garlic, Ginger & Green Chilies (Fresh stock)',
    amount: 280,
    category: 'Other',
    date: new Date().toISOString()
  },
  {
    id: 'exp_5',
    title: 'Disposal Paper Cups & Plates (1000 pcs)',
    amount: 350,
    category: 'Utensils',
    date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() // 2 days ago
  }
];

// Grounded credit list (Udhaar / Local Book of Trust)
export const INITIAL_CREDITS: CreditSale[] = [
  {
    id: 'cr_1',
    customerName: 'Ramesh (Auto Driver)',
    customerPhone: '9876543210',
    amount: 75,
    description: '5 Cutting Chais and 2 Vada Pavs on tab',
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    status: 'pending'
  },
  {
    id: 'cr_2',
    customerName: 'Amit (Security Guard)',
    customerPhone: '9123456789',
    amount: 120,
    description: 'Weekly morning tea & samosas',
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    status: 'pending'
  },
  {
    id: 'cr_3',
    customerName: 'Vikranth (Courier Delivery Boy)',
    customerPhone: '8899001122',
    amount: 40,
    description: 'Filter Coffee & Veg Wedges (outstanding)',
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    status: 'pending'
  },
  {
    id: 'cr_4',
    customerName: 'Sharmaji (Grocery Owner)',
    customerPhone: '9345678901',
    amount: 150,
    description: 'Samosas & Bun Maska for shop assistants',
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    status: 'settled',
    settledAt: new Date().toISOString()
  }
];

// Seeding standard high-fidelity monthly statistics for local trend reports (last 6 months)
export const SEED_MONTHLY_TRENDS = [
  { month: 'Dec', sales: 32000, expenses: 14500, profit: 17500 },
  { month: 'Jan', sales: 38400, expenses: 16200, profit: 22200 },
  { month: 'Feb', sales: 41200, expenses: 18500, profit: 22700 },
  { month: 'Mar', sales: 48900, expenses: 21000, profit: 27900 },
  { month: 'Apr', sales: 52000, expenses: 22400, profit: 29600 },
  { month: 'May', sales: 56500, expenses: 23800, profit: 32700 }
];
