import React, { useState, useEffect, useMemo } from 'react';
import { MenuItem, Order, OrderItem, OrderStatus, StallOffer, Expense, CreditSale } from './types';
import { INITIAL_MENU, SEED_ORDERS, INITIAL_OFFERS, INITIAL_EXPENSES, INITIAL_CREDITS, SEED_MONTHLY_TRENDS } from './data';
import { StatsCounter } from './components/StatsCounter';
import { OrderPuncher } from './components/OrderPuncher';
import { KitchenQueue } from './components/KitchenQueue';
import { CustomerDisplay } from './components/CustomerDisplay';
import { MenuEditor } from './components/MenuEditor';

import { 
  Coffee, 
  ChefHat, 
  Settings, 
  RotateCcw, 
  CheckCircle, 
  Sparkles,
  Volume2, 
  VolumeX, 
  Edit2, 
  Save, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Tag,
  ToggleLeft,
  ToggleRight,
  Package,
  Plus,
  Trash2,
  BookOpen,
  DollarSign,
  TrendingDown,
  Info
} from 'lucide-react';

export default function App() {
  // Sync state with localStorage to support persistent sessions for busy vendors
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('roadside_stall_orders');
    return saved ? JSON.parse(saved) : SEED_ORDERS;
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('roadside_stall_menu');
    return saved ? JSON.parse(saved) : INITIAL_MENU;
  });

  const [offers, setOffers] = useState<StallOffer[]>(() => {
    const saved = localStorage.getItem('roadside_stall_offers');
    return saved ? JSON.parse(saved) : INITIAL_OFFERS;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('roadside_stall_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [creditSales, setCreditSales] = useState<CreditSale[]>(() => {
    const saved = localStorage.getItem('roadside_stall_credits');
    return saved ? JSON.parse(saved) : INITIAL_CREDITS;
  });

  const [currencySymbol, setCurrencySymbol] = useState<string>(() => {
    return localStorage.getItem('roadside_stall_currency') || '₹';
  });

  const [stallName, setStallName] = useState<string>(() => {
    return localStorage.getItem('roadside_stall_name') || 'Special Cutting Chai & Snacks';
  });

  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('roadside_stall_voice');
    return saved ? saved === 'true' : true;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'kitchen' | 'accounts' | 'settings'>('dashboard');
  const [isEditingStallName, setIsEditingStallName] = useState(false);
  const [tempStallName, setTempStallName] = useState(stallName);

  // Form input states for adding expenses
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<'Milk & Dairy' | 'Spices & Tea' | 'Gas & Charcoal' | 'Utensils' | 'Rent & Utilities' | 'Other'>('Milk & Dairy');

  // Form input states for credit sales (Udhaar Book)
  const [creditName, setCreditName] = useState('');
  const [creditPhone, setCreditPhone] = useState('');
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDesc, setCreditDesc] = useState('');

  // Write variables back to localStorage when altered
  useEffect(() => {
    localStorage.setItem('roadside_stall_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_menu', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_offers', JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_credits', JSON.stringify(creditSales));
  }, [creditSales]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_currency', currencySymbol);
  }, [currencySymbol]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_name', stallName);
  }, [stallName]);

  useEffect(() => {
    localStorage.setItem('roadside_stall_voice', String(voiceEnabled));
  }, [voiceEnabled]);

  // Compute stats like next token ID
  const nextTokenNumber = useMemo(() => {
    const activeTokens = orders.map((o) => o.tokenNumber);
    if (activeTokens.length === 0) return 101;
    const max = Math.max(...activeTokens);
    return max >= 999 ? 101 : max + 1; // loop back after 999
  }, [orders]);

  // Perform TTS & audio announcement for orders
  const announceOrderReady = (order: Order) => {
    try {
      // 1. Play dual-tone electronic bell chime (fully synthesized using Web Audio API)
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gainNode.gain.setValueAtTime(0.08, startTime); // comfortable volume
        gainNode.gain.exponentialRampToValueAtTime(0.005, startTime + duration);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = audioCtx.currentTime;
      playTone(523.25, now, 0.22);       // C5
      playTone(659.25, now + 0.12, 0.22);  // E5
      playTone(783.99, now + 0.24, 0.35);  // G5

      // 2. Automated TTS broadcast
      if (voiceEnabled && 'speechSynthesis' in window) {
        setTimeout(() => {
          // Speak nicely
          const itemSummary = order.items.map(item => `${item.quantity} ${item.menuItem.name}`).join(' and ');
          // Speak in english with structured clarity
          const announcementText = `Attention: Token ${order.tokenNumber} for ${order.customerName} is ready! Please collect your ${order.items[0]?.menuItem.name || 'order'}.`;
          
          const utterance = new SpeechSynthesisUtterance(announcementText);
          utterance.rate = 0.95; // slightly slower for local vendor clarity
          utterance.pitch = 1.05;
          window.speechSynthesis.cancel(); // clear previous speech
          window.speechSynthesis.speak(utterance);
        }, 500);
      }
    } catch (err) {
      console.warn('Audio Context / TTS blocked until interaction:', err);
    }
  };

  // HANDLERS
  const handlePlaceOrder = (
    customerName: string,
    items: OrderItem[],
    tokenNumber: number,
    notes?: string,
    discountApplied?: number,
    appliedOfferId?: string,
    paymentMethod?: 'UPI' | 'Cash'
  ) => {
    const rawTotal = items.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);
    const calculatedTotal = discountApplied ? Math.max(0, rawTotal - discountApplied) : rawTotal;

    const newOrder: Order = {
      id: `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      tokenNumber,
      customerName,
      items,
      total: calculatedTotal,
      discountApplied,
      appliedOfferId,
      createdAt: new Date().toISOString(),
      status: 'preparing',
      notes,
      paymentMethod: paymentMethod || 'UPI',
    };

    // Store order
    setOrders((prev) => [newOrder, ...prev]);

    // Live inventory decrementing as order is punched!
    setMenuItems((prevMenu) =>
      prevMenu.map((item) => {
        const ordered = items.find((qtyItem) => qtyItem.menuItem.id === item.id);
        if (ordered) {
          const currentStock = item.stockQuantity !== undefined ? item.stockQuantity : 100;
          return {
            ...item,
            stockQuantity: Math.max(0, currentStock - ordered.quantity),
          };
        }
        return item;
      })
    );
  };

  // ADVANCED BOOK-KEEPING HANDLERS
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseTitle.trim() || !expenseAmount.trim()) return;
    const amt = parseFloat(expenseAmount) || 0;
    if (amt <= 0) return;

    const newExpense: Expense = {
      id: `expense_${Date.now()}`,
      title: expenseTitle.trim(),
      amount: amt,
      category: expenseCategory,
      date: new Date().toISOString()
    };

    setExpenses(prev => [newExpense, ...prev]);
    setExpenseTitle('');
    setExpenseAmount('');
  };

  const handleRemoveExpense = (id: string) => {
    if (confirm('Are you sure you want to delete this expense record?')) {
      setExpenses(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleAddCredit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditName.trim() || !creditAmount.trim()) return;
    const amt = parseFloat(creditAmount) || 0;
    if (amt <= 0) return;

    const newCredit: CreditSale = {
      id: `credit_${Date.now()}`,
      customerName: creditName.trim(),
      customerPhone: creditPhone.trim() || undefined,
      amount: amt,
      description: creditDesc.trim() || 'General tea/snacks credit tab',
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    setCreditSales(prev => [newCredit, ...prev]);
    setCreditName('');
    setCreditPhone('');
    setCreditAmount('');
    setCreditDesc('');
  };

  const handleSettleCredit = (id: string) => {
    if (confirm('Mark this customer credit account as SETTLED? This implies they paid back the outstanding amount.')) {
      setCreditSales(prev =>
        prev.map(cr => cr.id === id ? { ...cr, status: 'settled', settledAt: new Date().toISOString() } : cr)
      );
    }
  };

  const handleRemoveCredit = (id: string) => {
    if (confirm('Delete this credit entry from the accounts entirely?')) {
      setCreditSales(prev => prev.filter(cr => cr.id !== id));
    }
  };

  const handleRestockInventoryItem = (itemId: string, qtyToAdd: number) => {
    setMenuItems(prev =>
      prev.map(item => {
        if (item.id === itemId) {
          const defaultStock = item.stockQuantity ?? 100;
          return {
            ...item,
            stockQuantity: Math.max(0, defaultStock + qtyToAdd)
          };
        }
        return item;
      })
    );
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated = {
            ...order,
            status: newStatus,
            readyAt: newStatus === 'ready' ? new Date().toISOString() : order.readyAt,
          };
          
          // Trigger voice chime if updated to ready
          if (newStatus === 'ready') {
            announceOrderReady(updated);
          }
          return updated;
        }
        return order;
      })
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    if (confirm('Are you sure you want to cancel and remove this order ticket?')) {
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
    }
  };

  const handleUpdateMenu = (newMenu: MenuItem[]) => {
    setMenuItems(newMenu);
  };

  const handleSaveStallName = () => {
    if (tempStallName.trim()) {
      setStallName(tempStallName.trim());
      setIsEditingStallName(false);
    }
  };

  const handleResetData = () => {
    if (confirm('Warning: This will delete your current setup and reload standard stall values. Is that okay?')) {
      setOrders(SEED_ORDERS);
      setMenuItems(INITIAL_MENU);
      setOffers(INITIAL_OFFERS);
      setExpenses(INITIAL_EXPENSES);
      setCreditSales(INITIAL_CREDITS);
      setCurrencySymbol('₹');
      setStallName('Special Cutting Chai & Snacks');
      alert('Stall reloaded with sample dataset!');
    }
  };

  // Quick statistics lists
  const lowStockItems = useMemo(() => {
    return menuItems.filter((item) => (item.stockQuantity ?? 0) < 15);
  }, [menuItems]);

  const activeOrdersCount = useMemo(() => {
    return orders.filter((o) => o.status === 'preparing' || o.status === 'ready').length;
  }, [orders]);

  const activePreparingCount = useMemo(() => {
    return orders.filter((o) => o.status === 'preparing').length;
  }, [orders]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12 flex flex-col justify-between" id="applet-primary-layout">
      
      {/* 1. TOP ANNOUNCER / BANNER */}
      <div className="bg-slate-950 text-slate-350 text-[11px] py-2 px-4 border-b border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-2 font-mono">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>STALL TELEMETRY: ACTIVE ON LOCAL COOKER INTERFACE</span>
        </div>
        <div className="flex items-center gap-4">
          <span>CURRENCY: <strong className="text-white">{currencySymbol}</strong></span>
          <span>TODAY: <strong className="text-white">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</strong></span>
        </div>
      </div>

      {/* 2. MAIN APP CONTAINER */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-5 flex-1 space-y-6">
        
        {/* SHOP LOGO, TITLE & NAVIGATION */}
        <section className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="stall-header-section">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-100 flex justify-center items-center">
              <Coffee className="w-6 h-6 animate-bounce" />
            </div>
            
            <div className="min-w-0">
              {isEditingStallName ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    id="edit-stall-name-input"
                    type="text"
                    value={tempStallName}
                    onChange={(e) => setTempStallName(e.target.value)}
                    className="border border-slate-300 py-1 px-3 text-sm rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-sans font-bold text-slate-950 block max-w-xs"
                  />
                  <button
                    id="save-stall-name-btn"
                    onClick={handleSaveStallName}
                    className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                    title="Save name"
                  >
                    <Save className="w-3.5 h-3.5" />
                  </button>
                  <button
                    id="cancel-stall-name-btn"
                    onClick={() => {
                      setTempStallName(stallName);
                      setIsEditingStallName(false);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-700 font-medium font-sans px-1"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-0.5">
                  <h1 className="font-extrabold text-slate-950 text-base md:text-lg font-sans tracking-tight leading-none truncate max-w-sm md:max-w-md">
                    {stallName}
                  </h1>
                  <button
                    id="trigger-edit-stall-name"
                    onClick={() => setIsEditingStallName(true)}
                    className="p-1 rounded-md hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
                    title="Change stall title"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-3xs text-slate-500 font-bold uppercase tracking-wider mt-1 flex items-center gap-1.5">
                <span>📍 Street Vendor Dashboard Portal</span>
                <span>•</span>
                <span className="text-indigo-600">Assigning Token #{nextTokenNumber} next</span>
              </p>
            </div>
          </div>

          {/* Tab Navigation System (Single Page View Filter) */}
          <nav className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-2xl w-full md:w-auto" id="navigation-tabs">
            <button
              id="tab-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold leading-none tracking-tight flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white text-slate-950 shadow-xs border border-slate-200/40'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <Coffee className="w-3.5 h-3.5 text-indigo-600" />
              Store POS Terminal
            </button>
            <button
              id="tab-btn-kitchen"
              onClick={() => setActiveTab('kitchen')}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold leading-none tracking-tight flex items-center justify-center gap-1.5 transition-all duration-150 relative cursor-pointer ${
                activeTab === 'kitchen'
                  ? 'bg-white text-slate-950 shadow-xs border border-slate-200/40'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <ChefHat className="w-3.5 h-3.5 text-indigo-600" />
              Kitchen Monitor
              {activePreparingCount > 0 && (
                <span className="absolute -top-1 -right-1 text-[9px] font-black w-4.5 h-4.5 bg-rose-600 text-white rounded-full flex items-center justify-center border border-white animate-pulse">
                  {activePreparingCount}
                </span>
              )}
            </button>
            <button
              id="tab-btn-accounts"
              onClick={() => setActiveTab('accounts')}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold leading-none tracking-tight flex items-center justify-center gap-1.5 transition-all duration-150 relative cursor-pointer ${
                activeTab === 'accounts'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <TrendingUp className={`w-3.5 h-3.5 ${activeTab === 'accounts' ? 'text-white' : 'text-emerald-600'}`} />
              Accounts & Books
              {lowStockItems.length > 0 && (
                <span className="absolute -top-1 -right-1 text-[9.5px] font-bold w-4.5 h-4.5 bg-rose-500 text-white rounded-full flex items-center justify-center border border-white">
                  {lowStockItems.length}
                </span>
              )}
            </button>
            <button
              id="tab-btn-settings"
              onClick={() => setActiveTab('settings')}
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold leading-none tracking-tight flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white text-slate-950 shadow-xs border border-slate-200/40'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              Menu & Config
            </button>
          </nav>
        </section>

        {/* METRICS ROW TICKER */}
        <StatsCounter orders={orders} menuItems={menuItems} currencySymbol={currencySymbol} />

        {/* CORE SWAP CONTAINER */}
        <section className="mt-6" id="dashboard-core-view-stage">
          
          {/* TAB 1: POS / CHECKOUT & BILLBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6" id="pos-terminal-content">
              {/* Order Puncher & Active Bill Summary widget */}
              <OrderPuncher
                menuItems={menuItems}
                currencySymbol={currencySymbol}
                nextToken={nextTokenNumber}
                activeOffers={offers}
                onPlaceOrder={handlePlaceOrder}
              />

              {/* Billboard screen for waiting customers */}
              <div className="mt-8 border-t border-slate-200 pt-8" id="customer-billboard-boundary">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-950 font-sans tracking-tight">
                      Customer Queue Status Board
                    </h2>
                    <p className="text-xs text-slate-500">
                      Customers look at this layout to track if their ordered tea, burgers, or samosas are under preparation or ready to be collected.
                    </p>
                  </div>
                  
                  {/* Shortcut to kitchen full view */}
                  <button
                    id="goto-kitchen-shortcut"
                    onClick={() => setActiveTab('kitchen')}
                    className="text-xs font-bold font-sans text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer hover:underline"
                  >
                    Open Live Kitchen Queue Monitor
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <CustomerDisplay
                  orders={orders}
                  voiceEnabled={voiceEnabled}
                  onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
                />
              </div>
            </div>
          )}

          {/* TAB 2: CHEF MONITOR QUEUE */}
          {activeTab === 'kitchen' && (
            <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-sm" id="kitchen-queue-content">
              <KitchenQueue
                orders={orders}
                currencySymbol={currencySymbol}
                onUpdateStatus={handleUpdateOrderStatus}
                onDeleteOrder={handleDeleteOrder}
                onPlayChime={announceOrderReady}
              />
            </div>
          )}

          {/* TAB 4: ADVANCED ACCOUNTS, EXPENSES & UDHAAR LEDGER */}
          {activeTab === 'accounts' && (
            <div className="space-y-6 animate-fade-in animate-duration-150" id="accounts-manager-view">
              
              {/* Top Summary Tiles - High Performance Day-to-Day Telemetry */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="accounts-quick-cards">
                <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Udhaar register</span>
                    <span className="p-1 px-2.5 rounded-full text-[9px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">Trust Book</span>
                  </div>
                  <div>
                    <h4 className="text-3xs text-slate-400 mb-1 font-sans">Active Outstanding Tab</h4>
                    <span className="text-xl md:text-2xl font-black font-mono leading-none">
                      {currencySymbol}{creditSales.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.amount, 0).toLocaleString()}
                    </span>
                    <p className="text-3xs text-slate-500 mt-1.5 font-sans leading-none">
                      Owed by {creditSales.filter(c => c.status === 'pending').length} local regulars (auto drivers/guards)
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Expenses logged</span>
                    <span className="p-1 px-2.5 rounded-full text-[9px] font-black bg-rose-500/10 text-rose-400 border border-rose-500/20 uppercase font-mono">Cost Book</span>
                  </div>
                  <div>
                    <h4 className="text-3xs text-slate-400 mb-1 font-sans">Total Expenses Logged</h4>
                    <span className="text-xl md:text-2xl font-black font-mono leading-none">
                      {currencySymbol}{expenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                    </span>
                    <p className="text-3xs text-slate-500 mt-1.5 font-sans leading-none">
                      Milk dairy products, gas cooker fuel and chai spices
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white p-5 rounded-3xl border border-slate-800 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Projected daily net</span>
                    {orders.length > 0 && (
                      <span className="p-1 px-2.5 rounded-full text-[9px] font-black bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase font-sans">ROI</span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-3xs text-slate-400 mb-1 font-sans">Calculated Margin Today</h4>
                    {(() => {
                      const netSales = orders.reduce((sum, o) => sum + o.total, 0);
                      const netExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
                      const margin = netSales - netExpenses;
                      const marginColor = margin >= 0 ? 'text-emerald-400' : 'text-rose-500';
                      return (
                        <>
                          <span className={`text-xl md:text-2xl font-black font-mono leading-none ${marginColor}`}>
                            {margin >= 0 ? '+' : '-'}{currencySymbol}{Math.abs(margin).toLocaleString()}
                          </span>
                          <p className="text-3xs text-slate-500 mt-1.5 font-sans leading-none">
                            Sales ({currencySymbol}{netSales}) vs Cost ({currencySymbol}{netExpenses})
                          </p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="accounts-major-workspaces-row">
                
                {/* COLUMN 1: EXPENSE LOG BOOK & UDHAAR LEDGER REGISTER (7 COLS) */}
                <div className="lg:col-span-7 space-y-6" id="bookkeeping-ledgers-block">
                  
                  {/* sub-block A: DAILY EXPENSES LOGGER */}
                  <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-xs" id="expenses-notebook">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-950 font-sans tracking-tight mb-1 flex items-center gap-1.5">
                        <TrendingDown className="w-4 h-4 text-rose-500 shrink-0" /> Expense Recording Sheet
                      </h3>
                      <p className="text-2xs text-slate-500 mb-4 font-sans">
                        Pencil down immediate daily cash expenses paid for milk bulk bags, sugar jars, or cardboard boxes.
                      </p>
                    </div>

                    {/* Add Expense Form */}
                    <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/50 mb-4" id="add-expense-mini-form">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Expensed Item</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Milk bags 10 Litres"
                          value={expenseTitle}
                          onChange={e => setExpenseTitle(e.target.value)}
                          className="bg-white border border-slate-250 text-xs font-semibold rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-900"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-slate-500">Amount ({currencySymbol})</label>
                        <input
                          type="number"
                          required
                          placeholder="Amount"
                          value={expenseAmount}
                          onChange={e => setExpenseAmount(e.target.value)}
                          className="bg-white border border-slate-250 text-xs font-bold font-mono rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-indigo-505 text-slate-900"
                        />
                      </div>

                      <div className="flex flex-col justify-end">
                        <button
                          type="submit"
                          className="py-2.5 px-3 rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-colors duration-155 text-2xs font-bold flex justify-center items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" /> Log Cost
                        </button>
                      </div>

                      <div className="sm:col-span-4 grid grid-cols-3 sm:grid-cols-6 gap-1 bg-white p-2 border border-slate-150 rounded-xl">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider self-center px-1 col-span-full sm:col-span-1 mb-1 sm:mb-0">Category:</span>
                        {(['Milk & Dairy', 'Spices & Tea', 'Gas & Charcoal', 'Utensils', 'Rent & Utilities', 'Other'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setExpenseCategory(cat)}
                            className={`px-1.5 py-1 text-[9px] font-black rounded-lg text-center cursor-pointer transition-colors truncate ${
                              expenseCategory === cat
                                ? 'bg-indigo-500 text-white'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </form>

                    {/* Expense Listing Scrollbox */}
                    <div className="overflow-x-auto overflow-y-auto max-h-[300px] pr-1" id="expenses-scroller-layout">
                      <table className="min-w-full text-xs font-sans text-left">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase text-[10px]">
                            <th className="py-2 pb-3">Cost Item</th>
                            <th className="py-2 pb-3">Category</th>
                            <th className="py-2 pb-3 text-right">Amount</th>
                            <th className="py-2 pb-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                          {expenses.map((exp) => (
                            <tr key={exp.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3 pr-2">
                                <div className="font-extrabold text-slate-950">{exp.title}</div>
                                <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                                  {new Date(exp.date).toLocaleDateString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </td>
                              <td className="py-3">
                                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200 uppercase tracking-wider">
                                  {exp.category}
                                </span>
                              </td>
                              <td className="py-3 text-right font-black font-mono text-slate-950">
                                {currencySymbol}{exp.amount.toLocaleString()}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExpense(exp.id)}
                                  className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                                  title="Delete record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                          {expenses.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-slate-400">
                                No expense records captured for today yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* sub-block B: LOCAL CREDIT UDHAAR LEDGER BOOK */}
                  <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-xs" id="udhaar-ledger-panel">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-950 font-sans tracking-tight mb-1 flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" /> Street Udhaar Trust Register
                      </h3>
                      <p className="text-2xs text-slate-500 mb-4 font-sans">
                        Record loose balance debt tabs for local guards, taxi captains, or shop assistants and mark as fully paid when settled.
                      </p>
                    </div>

                    {/* Add Credit Sale */}
                    <form onSubmit={handleAddCredit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-emerald-50/30 border border-emerald-100 p-4 rounded-2xl mb-4" id="add-udhaar-form">
                      <div className="sm:col-span-4 space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-emerald-800">Customer Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Auto Driver"
                          value={creditName}
                          onChange={e => setCreditName(e.target.value)}
                          className="bg-white border border-emerald-200/70 text-xs font-semibold rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-3 space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-emerald-800">Phone (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. 9876543210"
                          value={creditPhone}
                          onChange={e => setCreditPhone(e.target.value)}
                          className="bg-white border border-emerald-200/70 text-xs font-medium rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-3 space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-emerald-800">Tab Amnt ({currencySymbol})</label>
                        <input
                          type="number"
                          required
                          placeholder="Amount"
                          value={creditAmount}
                          onChange={e => setCreditAmount(e.target.value)}
                          className="bg-white border border-emerald-200/70 text-xs font-bold font-mono rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-900"
                        />
                      </div>

                      <div className="sm:col-span-2 flex flex-col justify-end">
                        <button
                          type="submit"
                          className="py-2 px-3 rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 transition-colors duration-155 text-2xs font-extrabold flex justify-center items-center gap-1 cursor-pointer w-full h-9.5 shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" /> Book 
                        </button>
                      </div>

                      <div className="sm:col-span-12 space-y-1">
                        <label className="text-[9.5px] font-black uppercase text-emerald-800">Item Notes / Remarks</label>
                        <input
                          type="text"
                          placeholder="Add detail (e.g. Ordered 6 chais & bun maska on balance)"
                          value={creditDesc}
                          onChange={e => setCreditDesc(e.target.value)}
                          className="bg-white border border-emerald-200/70 text-xs font-sans rounded-xl p-2 w-full focus:outline-hidden focus:ring-1 focus:ring-emerald-500 text-slate-900"
                        />
                      </div>
                    </form>

                    {/* Udhaar Ledger Listing */}
                    <div className="overflow-x-auto overflow-y-auto max-h-[300px] pr-1" id="udhaar-table-layout">
                      <table className="min-w-full text-xs font-sans text-left">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 font-extrabold uppercase text-[10px]">
                            <th className="py-2 pb-3">Regular Client</th>
                            <th className="py-2 pb-3">Tab Details</th>
                            <th className="py-2 pb-3 text-right">Owed Value</th>
                            <th className="py-2 pb-3 text-right">Status / Settlements</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                          {creditSales.map((cr) => (
                            <tr key={cr.id} className={`hover:bg-slate-50/50 transition-colors ${cr.status === 'settled' ? 'opacity-55' : ''}`}>
                              <td className="py-3">
                                <div className="font-extrabold text-slate-950 flex items-center gap-1.5 flex-wrap">
                                  <span>👤 {cr.customerName}</span>
                                  {cr.customerPhone && (
                                    <span className="text-[9px] px-1 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono">
                                      {cr.customerPhone}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                                  Opened: {new Date(cr.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </div>
                              </td>
                              <td className="py-3 text-slate-500 text-2xs pr-3 max-w-[150px] truncate hover:whitespace-normal transition-all" title={cr.description}>
                                {cr.description}
                              </td>
                              <td className="py-3 text-right font-black font-mono text-slate-950">
                                {currencySymbol}{cr.amount.toLocaleString()}
                              </td>
                              <td className="py-3 text-right pr-1">
                                <div className="flex justify-end gap-1 items-center">
                                  {cr.status === 'pending' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleSettleCredit(cr.id)}
                                      className="px-2.5 py-1 text-[9px] font-black rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all cursor-pointer inline-flex items-center gap-1 uppercase"
                                      title="Mark as paid by customer"
                                    >
                                      Settle Tab
                                    </button>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-lg text-[9px] font-black bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1 uppercase">
                                      Settle done
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCredit(cr.id)}
                                    className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                                    title="Wipe credit ledger entry"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {creditSales.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-slate-400">
                                Trust Ledger is completely empty! Great job settling accounts.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: CUSTOM MONTHLY PERFORMANCE CHART & SAFETY INVENTORY (5 COLS) */}
                <div className="lg:col-span-5 space-y-6" id="dashboard-graphics-block">
                  
                  {/* sub-block C: MULTI-METRIC PERFORMANCE CHART */}
                  <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-xs" id="monthly-trend-graph">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-950 font-sans tracking-tight mb-1 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-indigo-600 shrink-0" /> Dynamic Monthly Business Trend
                      </h3>
                      <p className="text-2xs text-slate-500 mb-4 font-sans">
                        Reactive bar elevations tracking Revenue vs Ingredients Expense vs Net Profit margins.
                      </p>
                    </div>

                    {/* Standard SVG Chart View - Perfect React 19 compatibility without package compile crashes */}
                    {(() => {
                      const liveSales = orders.reduce((sum, o) => sum + o.total, 0);
                      const liveExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

                      const finalTrendPoints = SEED_MONTHLY_TRENDS.map(t => {
                        if (t.month === 'May') {
                          // Merge May base with user's dynamically punched sales and expenses this session
                          const mergedSales = Math.max(t.sales, liveSales);
                          const mergedExp = Math.max(t.expenses, liveExpenses);
                          return {
                            ...t,
                            sales: mergedSales,
                            expenses: mergedExp,
                            profit: Math.max(0, mergedSales - mergedExp)
                          };
                        }
                        return t;
                      });

                      const maxOfAllSeries = Math.max(...finalTrendPoints.map(p => Math.max(p.sales, p.expenses))) || 1;
                      const gridLines = [0.25, 0.5, 0.75, 1];

                      return (
                        <div className="space-y-4 font-sans">
                          <div className="p-3 bg-indigo-950 text-white rounded-2xl flex items-center justify-between border border-indigo-900 shadow-3xs">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">📊</span>
                              <div>
                                <h4 className="text-[10px] font-extrabold uppercase text-indigo-200 font-sans leading-none">Performance Indicator</h4>
                                <p className="text-[11px] font-semibold text-white truncate mt-1">May Margin: <strong>{currencySymbol}{finalTrendPoints[finalTrendPoints.length-1].profit.toLocaleString()}</strong></p>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/25 text-emerald-400 border border-emerald-500/35 uppercase font-bold tracking-wider shrink-0 leading-none">
                              Active Book
                            </span>
                          </div>

                          <div className="w-full relative overflow-hidden bg-slate-50 p-4 border border-slate-200 rounded-2xl flex flex-col items-center">
                            <svg className="w-full h-auto max-w-md" viewBox="0 0 500 240" fill="none" xmlns="http://www.w3.org/2000/svg">
                              {/* Horizontal Gridlines */}
                              {gridLines.map((ratio, idx) => {
                                const yPos = 200 - ratio * 160;
                                const gridValue = Math.round(ratio * maxOfAllSeries);
                                return (
                                  <g key={idx}>
                                    <line x1="50" y1={yPos} x2="480" y2={yPos} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                                    <text x="8" y={yPos + 4} fill="#94A3B8" fontSize="9" fontWeight="bold" fontFamily="monospace">
                                      {gridValue >= 1000 ? `${(gridValue/1000).toFixed(1)}k` : gridValue}
                                    </text>
                                  </g>
                                );
                              })}

                              {/* Base Line */}
                              <line x1="50" y1="200" x2="480" y2="200" stroke="#94A3B8" strokeWidth="1.5" />

                              {/* Bars Mapping */}
                              {finalTrendPoints.map((pt, index) => {
                                const colWidth = 65;
                                const xCenter = 50 + index * colWidth + 25;
                                
                                // Heights
                                const sHeight = (pt.sales / maxOfAllSeries) * 160;
                                const eHeight = (pt.expenses / maxOfAllSeries) * 160;
                                const pHeight = (pt.profit / maxOfAllSeries) * 160;

                                // X-Offsets for double series bars
                                const widthBar = 11;
                                const xSales = xCenter - 14;
                                const xExpenses = xCenter - 2;
                                const xProfit = xCenter + 10;

                                return (
                                  <g key={pt.month} className="group cursor-pointer">
                                    {/* Sales Bar */}
                                    <rect
                                      x={xSales}
                                      y={200 - sHeight}
                                      width={widthBar}
                                      height={Math.max(2, sHeight)}
                                      fill="#6366F1"
                                      rx="3"
                                      className="transition-all hover:brightness-110"
                                    />
                                    {/* Expenses Bar */}
                                    <rect
                                      x={xExpenses}
                                      y={200 - eHeight}
                                      width={widthBar}
                                      height={Math.max(2, eHeight)}
                                      fill="#F43F5E"
                                      rx="3"
                                      className="transition-all hover:brightness-110"
                                    />
                                    {/* Profit Bar */}
                                    <rect
                                      x={xProfit}
                                      y={200 - pHeight}
                                      width={widthBar}
                                      height={Math.max(2, pHeight)}
                                      fill="#10B981"
                                      rx="3"
                                      className="transition-all hover:brightness-110"
                                    />

                                    {/* Month Label */}
                                    <text x={xCenter + 2} y="220" textAnchor="middle" fill="#64748B" fontSize="10.5" fontWeight="bold">
                                      {pt.month}
                                    </text>

                                    {/* Inline Hover Value Indicator (Hover helper text) */}
                                    <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-155">
                                      {/* Background panel */}
                                      <rect x={xCenter - 45} y="2" width="90" height="28" rx="6" fill="#0F172A" />
                                      <text x={xCenter} y="19" textAnchor="middle" fill="#10B981" fontSize="9.5" fontWeight="black" fontFamily="monospace">
                                        {currencySymbol}{(pt.profit/1000).toFixed(1)}k net
                                      </text>
                                    </g>
                                  </g>
                                );
                              })}
                            </svg>

                            {/* Chart Legends */}
                            <div className="flex gap-4.5 mt-4 text-[10.5px] font-extrabold uppercase tracking-wide text-slate-500 font-sans border-t border-slate-100 pt-3.5 w-full justify-center">
                              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#6366F1]"></span> Sales</span>
                              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#F43F5E]"></span> Expenses</span>
                              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#10B981]"></span> Net Profit</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  </div>

                  {/* sub-block D: SAFETY STOCK ALERTS & RAPID RESTOCKING CONSTRUCT */}
                  <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-xs" id="safety-stock-console">
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-950 font-sans tracking-tight mb-1 flex items-center gap-1.5">
                          <Package className="w-4 h-4 text-amber-600 shrink-0" /> Low Stock Alerts
                        </h3>
                        <p className="text-2xs text-slate-500 font-sans">
                          Replenish stock below safety limits inside this console.
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[9px] font-black uppercase text-center font-mono">
                        Safe limit: 15
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-[295px] overflow-y-auto pr-1" id="stock-refill-list-scrollable">
                      {menuItems.map((item) => {
                        const stockLvl = item.stockQuantity ?? 0;
                        const isLow = stockLvl < 15;
                        const isCritical = stockLvl < 5;

                        return (
                          <div
                            key={item.id}
                            id={`stock-card-${item.id}`}
                            className={`p-3 rounded-2xl border transition-all ${
                              isCritical
                                ? 'bg-rose-50/50 border-rose-300'
                                : isLow
                                ? 'bg-amber-50/50 border-amber-250 animate-pulse'
                                : 'bg-slate-50 border-slate-150'
                            } flex flex-col sm:flex-row justify-between sm:items-center gap-3`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-xl">
                                {item.category === 'beverages' ? '☕' : item.category === 'snacks' ? '🥖' : item.category === 'fastfood' ? '🍔' : '🍧'}
                              </span>
                              <div className="min-w-0">
                                <h4 className="font-extrabold text-xs text-slate-900 truncate font-sans">
                                  {item.name}
                                </h4>
                                <div className="flex items-center gap-1 px-1 py-0.5 rounded-md mt-1 w-fit bg-white border">
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    isCritical ? 'bg-rose-600 animate-ping' : isLow ? 'bg-amber-500' : 'bg-green-500'
                                  }`}></span>
                                  <span className="text-[9px] font-bold text-slate-600 uppercase font-mono tracking-wider">
                                    {stockLvl} units left
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Refill Options Row */}
                            <div className="flex items-center gap-1 shrink-0 bg-white p-1 rounded-xl border self-end sm:self-auto">
                              <span className="text-[9px] font-black uppercase text-slate-400 px-1 font-sans">Refill</span>
                              <button
                                type="button"
                                id={`refill-item-10-${item.id}`}
                                onClick={() => handleRestockInventoryItem(item.id, 10)}
                                className="px-2 py-1 text-[9px] font-black text-slate-700 bg-slate-50 hover:bg-slate-200 rounded-lg border cursor-pointer transition-colors font-mono"
                              >
                                +10
                              </button>
                              <button
                                type="button"
                                id={`refill-item-25-${item.id}`}
                                onClick={() => handleRestockInventoryItem(item.id, 25)}
                                className="px-2 py-1 text-[9px] font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 cursor-pointer transition-colors font-mono"
                              >
                                +25
                              </button>
                              <button
                                type="button"
                                id={`refill-item-100-${item.id}`}
                                onClick={() => handleRestockInventoryItem(item.id, 100)}
                                className="px-2 py-1 text-[9px] font-black text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 cursor-pointer transition-colors font-mono"
                              >
                                +100
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 3: SETTINGS, PRICING & DATA RECONFIG */}
          {activeTab === 'settings' && (
            <div className="space-y-6" id="settings-admin-content">
              
              {/* Menu and item pricing manager */}
              <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-sm">
                <h2 className="text-base font-extrabold text-slate-950 font-sans tracking-tight mb-2">
                  Roadside Stall Menu Catalog
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Adjust selling prices on-the-fly, declare items out of stock if ingredients finish, or introduce a monsoon special snack.
                </p>
                <MenuEditor
                  menuItems={menuItems}
                  currencySymbol={currencySymbol}
                  onUpdateMenu={handleUpdateMenu}
                />
              </div>

              {/* Stall Promotions Manager */}
              <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-sm space-y-4" id="promotions-manager-block">
                <div>
                  <h2 className="text-base font-extrabold text-slate-950 font-sans tracking-tight mb-1 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-indigo-600" /> Stall Coupon Code & Offers Console
                  </h2>
                  <p className="text-xs text-slate-500">
                    Control active marketing promotions offered at your roadside shop today. Toggle, disable, or custom-tune the exact savings values!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="offers-admin-grid">
                  {offers.map((offer) => (
                    <div
                      key={offer.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        offer.isActive
                          ? 'bg-amber-50/50 border-amber-200'
                          : 'bg-slate-50/60 border-slate-250 opacity-70'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-2.5">
                          <span className="text-2xl mt-0.5">{offer.emoji}</span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-extrabold text-xs text-slate-900 font-sans">
                                {offer.title}
                              </h3>
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-indigo-600 text-white font-mono uppercase tracking-wide">
                                {offer.code}
                              </span>
                            </div>
                            <p className="text-3xs text-slate-600 mt-1 font-sans">
                              {offer.description}
                            </p>
                          </div>
                        </div>

                        {/* Interactive toggle control switch */}
                        <button
                          type="button"
                          id={`toggle-offer-${offer.code}`}
                          onClick={() => {
                            setOffers(prev =>
                              prev.map(o => o.id === offer.id ? { ...o, isActive: !o.isActive } : o)
                            );
                          }}
                          className="text-slate-500 hover:text-indigo-600 cursor-pointer"
                        >
                          {offer.isActive ? (
                            <ToggleRight className="w-9 h-9 text-indigo-600" strokeWidth={1.5} />
                          ) : (
                            <ToggleLeft className="w-9 h-9 text-slate-400" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>

                      {/* Customize discount value input */}
                      <div className="mt-3.5 pt-3.5 border-t border-dashed border-slate-200 flex items-center justify-between">
                        <span className="text-3xs font-extrabold text-slate-500 uppercase tracking-wider font-sans">
                          Discount Value
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700 font-mono">
                            {offer.type === 'percentage' ? '%' : currencySymbol}
                          </span>
                          <input
                            type="number"
                            id={`value-input-${offer.code}`}
                            value={offer.discountValue}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10) || 0;
                              setOffers(prev =>
                                prev.map(o => o.id === offer.id ? { ...o, discountValue: Math.max(0, val) } : o)
                              );
                            }}
                            className="bg-white border text-center border-slate-250 rounded-xl px-2.5 py-1 w-16 text-xs font-bold font-mono focus:outline-hidden focus:ring-1 focus:ring-indigo-500 text-slate-950"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Currency & Stall Admin Configurations */}
              <div className="bg-white p-5 md:p-6 border border-slate-100 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6" id="shop-configurations-block">
                
                {/* Visual Settings */}
                <div className="space-y-4">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
                    Regional & Local Settings
                  </h3>
                  
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 font-sans">
                      Active Currency Symbol
                    </label>
                    <div className="flex gap-2" id="currency-tab-selectors">
                      {['₹', '$', '€', '£', '¥'].map((symbol) => (
                        <button
                          key={symbol}
                          id={`currency-btn-${symbol === '₹' ? 'rupee' : symbol}`}
                          onClick={() => setCurrencySymbol(symbol)}
                          className={`w-10 h-10 rounded-xl font-bold font-mono text-sm border flex items-center justify-center transition-all ${
                            currencySymbol === symbol
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {symbol}
                        </button>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Swaps prices dynamically on checkout lists, receipts, and order tickets.
                    </p>
                  </div>
                </div>

                {/* Operations Recovery */}
                <div className="space-y-4 bg-slate-50 border border-slate-200/50 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <RotateCcw className="w-4 h-4 text-amber-600" /> Administrative Operations
                    </h3>
                    <p className="text-2xs text-slate-500 mt-2 leading-relaxed">
                      Wipe active cart counts, orders waiting lists, and customized inventory to reload the default cutting chai snack shop datasets.
                    </p>
                  </div>

                  <button
                    id="danger-reset-dataset-btn"
                    onClick={handleResetData}
                    className="mt-4 w-full sm:w-auto self-start px-4 py-2 border border-rose-200 text-rose-600 font-bold font-sans text-2xs hover:bg-rose-50 rounded-xl transition-colors shrink-0"
                  >
                    Reset Dashboard to Sample Defaults
                  </button>
                </div>

              </div>

            </div>
          )}

        </section>

      </main>

      {/* 3. APP FOOTER */}
      <footer className="mt-12 text-center text-[11px] text-slate-400 font-sans border-t border-slate-200/60 pt-6 max-w-7xl mx-auto w-full px-4">
        <p className="font-medium text-slate-500">
          Professional Roadside Shop POS & Live Queue Dashboard — Serving Chai, Snacks, and Smiles.
        </p>
        <p className="text-slate-400/80 mt-1 font-mono">
          STALL STATUS: INSTALLED & RUNNING ON SANDBOX AGENT PORT IN CONTAINER ENV
        </p>
      </footer>

    </div>
  );
}
