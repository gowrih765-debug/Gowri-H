import React from 'react';
import { Order, MenuItem } from '../types';
import { Wallet, CreditCard, Users, Star, AlertTriangle, Coins } from 'lucide-react';

interface StatsCounterProps {
  orders: Order[];
  menuItems: MenuItem[];
  currencySymbol: string;
}

export const StatsCounter: React.FC<StatsCounterProps> = ({ orders, menuItems, currencySymbol }) => {
  // 1. Calculate Sales and Payment Mode splits
  const completedOrActiveOrders = orders.filter(o => o.status !== 'preparing' || true); // we count all punched items since roadside is instant-pay

  const totalSales = completedOrActiveOrders.reduce((sum, order) => sum + order.total, 0);
  
  const upiSales = completedOrActiveOrders
    .filter(order => order.paymentMethod === 'UPI')
    .reduce((sum, order) => sum + order.total, 0);

  const cashSales = completedOrActiveOrders
    .filter(order => !order.paymentMethod || order.paymentMethod === 'Cash')
    .reduce((sum, order) => sum + order.total, 0);

  // 2. Count of customers
  const customerCount = orders.length;

  // 3. Compute best seller item from ordered logs
  const itemCounts: { [name: string]: { qty: number; emoji: string } } = {};
  
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const name = item.menuItem.name;
      // category emoji lookup
      const emojis: { [cat: string]: string } = {
        beverages: '☕',
        snacks: '🥖',
        fastfood: '🍔',
        desserts: '🍧'
      };
      const emoji = emojis[item.menuItem.category] || '🍽️';
      
      if (!itemCounts[name]) {
        itemCounts[name] = { qty: 0, emoji };
      }
      itemCounts[name].qty += item.quantity;
    });
  });

  const bestSellers = Object.entries(itemCounts)
    .sort((a, b) => b[1].qty - a[1].qty);

  const bestSellerDisplay = bestSellers.length > 0 
    ? `${bestSellers[0][1].emoji} ${bestSellers[0][0]} (${bestSellers[0][1].qty} sold)`
    : 'None punched yet';

  // 4. Calculate stock left
  const totalStockLeft = menuItems.reduce((sum, item) => sum + (item.stockQuantity || 0), 0);
  const lowStockItems = menuItems.filter(item => (item.stockQuantity ?? 0) < 15);

  const statsList = [
    {
      id: 'stat-sales-today',
      label: "Total Sales Today",
      value: `${currencySymbol}${totalSales.toLocaleString()}`,
      description: 'Grand overall turnover',
      icon: <Coins className="w-5 h-5 text-emerald-600" />,
      color: 'bg-emerald-50 border-emerald-100/70 text-emerald-950',
    },
    {
      id: 'stat-customers-today',
      label: 'Number of Customers',
      value: `${customerCount} clients`,
      description: 'Total accounts punched today',
      icon: <Users className="w-5 h-5 text-indigo-600" />,
      color: 'bg-indigo-50 border-indigo-100/70 text-indigo-950',
    },
    {
      id: 'stat-upi-received',
      label: 'UPI Received',
      value: `${currencySymbol}${upiSales.toLocaleString()}`,
      description: '📱 QR online payments',
      icon: <CreditCard className="w-5 h-5 text-blue-600" />,
      color: 'bg-blue-50 border-blue-100/70 text-blue-950',
    },
    {
      id: 'stat-cash-received',
      label: 'Cash Received',
      value: `${currencySymbol}${cashSales.toLocaleString()}`,
      description: '💵 Cash register total',
      icon: <Wallet className="w-5 h-5 text-amber-600" />,
      color: 'bg-amber-50 border-amber-100/70 text-amber-950',
    },
    {
      id: 'stat-items-sold',
      label: 'Items Sold Most',
      value: bestSellers.length > 0 ? `${bestSellers[0][1].emoji} ${bestSellers[0][0]}` : 'None yet',
      description: bestSellers.length > 0 ? `${bestSellers[0][1].qty} units sold overall` : 'Punches empty',
      icon: <Star className="w-5 h-5 text-purple-600" />,
      color: 'bg-purple-50 border-purple-100/70 text-purple-950',
    },
    {
      id: 'stat-stock-left',
      label: 'Total Stock Left',
      value: `${totalStockLeft.toLocaleString()} units`,
      description: lowStockItems.length > 0 
        ? `⚠️ ${lowStockItems.length} items low (<15)` 
        : '✅ Inventory healthy',
      icon: <AlertTriangle className={`w-5 h-5 ${lowStockItems.length > 0 ? 'text-rose-600 animate-pulse' : 'text-gray-500'}`} />,
      color: lowStockItems.length > 0 
        ? 'bg-rose-50 border-rose-200 text-rose-950' 
        : 'bg-slate-50 border-slate-200 text-slate-950',
    },
  ];

  return (
    <section>
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5" id="stats-counter-container">
        {statsList.map((stat) => (
          <div
            key={stat.id}
            id={stat.id}
            className={`p-3.5 rounded-2xl border ${stat.color} flex flex-col justify-between shadow-3xs transition-all duration-200 hover:shadow-xs`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider truncate leading-none">
                {stat.label}
              </span>
              <div className="p-1 rounded-lg bg-white shrink-0 shadow-3xs">{stat.icon}</div>
            </div>
            
            <div className="mt-2.5">
              <div className="text-sm md:text-base font-black font-mono tracking-tight text-slate-900 leading-none truncate">
                {stat.value}
              </div>
              <p className="text-[10px] text-slate-500 font-sans mt-1 leading-none truncate">
                {stat.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
