import React, { useState, useMemo } from 'react';
import { MenuItem, OrderItem, StallOffer } from '../types';
import { ShoppingBag, Search, Plus, Minus, Trash2, User, Ticket, FileText, Sparkles, AlertCircle, Heart, CloudRain, Star } from 'lucide-react';

interface OrderPuncherProps {
  menuItems: MenuItem[];
  currencySymbol: string;
  nextToken: number;
  activeOffers: StallOffer[];
  onPlaceOrder: (
    customerName: string,
    items: OrderItem[],
    tokenNumber: number,
    notes?: string,
    discountApplied?: number,
    appliedOfferId?: string,
    paymentMethod?: 'UPI' | 'Cash'
  ) => void;
}

export const OrderPuncher: React.FC<OrderPuncherProps> = ({
  menuItems,
  currencySymbol,
  nextToken,
  activeOffers = [],
  onPlaceOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Cart state
  const [cart, setCart] = useState<{ [productId: string]: number }>({});
  const [customerName, setCustomerName] = useState<string>('');
  const [customToken, setCustomToken] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [appliedOffer, setAppliedOffer] = useState<StallOffer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash'>('UPI');

  // Categories translation
  const categories = [
    { value: 'all', label: 'All Items' },
    { value: 'beverages', label: '☕ Beverages' },
    { value: 'snacks', label: '🥖 Snacks' },
    { value: 'fastfood', label: '🍔 Fast Food' },
    { value: 'desserts', label: '🍧 Desserts' },
  ];

  // Filtering products
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchTerm]);

  // Actions for Cart
  const handleAddToCart = (item: MenuItem) => {
    if (!item.isAvailable) return;
    setCart((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
  };

  const handleRemoveOne = (itemId: string) => {
    setCart((prev) => {
      const current = prev[itemId] || 0;
      if (current <= 1) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: current - 1 };
    });
  };

  const handleAddOne = (itemId: string) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart((prev) => {
      const { [itemId]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleClearCart = () => {
    setCart({});
    setCustomerName('');
    setCustomToken('');
    setNotes('');
    setAppliedOffer(null);
    setPaymentMethod('UPI');
  };

  // Compute Cart Info
  const cartItems: OrderItem[] = useMemo(() => {
    return Object.entries(cart).map(([itemId, qty]) => {
      const item = menuItems.find((p) => p.id === itemId);
      return {
        menuItem: item!,
        quantity: qty,
      };
    }).filter((item) => item.menuItem !== undefined);
  }, [cart, menuItems]);

  const rawCartTotal = useMemo(() => {
    return cartItems.reduce((acc, current) => {
      return acc + (current.menuItem.price * current.quantity);
    }, 0);
  }, [cartItems]);

  // SMART RECOMMENDER ENGINE FOR VENDORS
  // Detects what is in the cart and recommends creative discount codes
  const recommendedOffers = useMemo(() => {
    if (cartItems.length === 0) return [];
    
    const recs: { code: string; message: string }[] = [];
    
    // 1. Check CHAI_COMBO eligibility (beverage + snack or fastfood)
    const hasBeverage = cartItems.some(i => i.menuItem.category === 'beverages');
    const hasSnackOrFast = cartItems.some(i => i.menuItem.category === 'snacks' || i.menuItem.category === 'fastfood');
    if (hasBeverage && hasSnackOrFast) {
      recs.push({
        code: 'CHAI_COMBO',
        message: '💡 combo unlocked! Tap TEA & SAMOSA COMBO to save ₹10!'
      });
    }

    // 2. Check Happy Hour (at least 4 beverages)
    const beverageCount = cartItems
      .filter(i => i.menuItem.category === 'beverages')
      .reduce((sum, item) => sum + item.quantity, 0);
    if (beverageCount >= 4) {
      recs.push({
        code: 'CHAI_4_DOZEN',
        message: '🥛 happy hour active! Tap TEA CREW DEAL to get ₹15 off!'
      });
    }

    // 3. Rain Special (snacks are present)
    const containsSizzlers = cartItems.some(i => i.menuItem.category === 'snacks' || i.menuItem.category === 'fastfood');
    if (containsSizzlers) {
      recs.push({
        code: 'RAIN_10',
        message: '🌧️ cloudy day special? Tap MONSOON RAIN FRY to slice 10% off!'
      });
    }

    return recs;
  }, [cartItems]);

  // CALCULATE STALL OFFER SAVINGS
  const discountSavings = useMemo(() => {
    if (!appliedOffer || cartItems.length === 0) return 0;
    
    let savings = 0;
    switch (appliedOffer.code) {
      case 'CHAI_COMBO': {
        // Flat combo reduction of ₹10 (ensure total is positive)
        savings = Math.min(appliedOffer.discountValue, rawCartTotal);
        break;
      }
      case 'CHAI_4_DOZEN': {
        // Flat ₹15 off for tea crew purchase
        savings = Math.min(appliedOffer.discountValue, rawCartTotal);
        break;
      }
      case 'RAIN_10': {
        // 10% discount on all snacks and fast food
        const friedTotal = cartItems
          .filter(i => i.menuItem.category === 'snacks' || i.menuItem.category === 'fastfood')
          .reduce((sum, current) => sum + (current.menuItem.price * current.quantity), 0);
        savings = Math.round(friedTotal * (appliedOffer.discountValue / 100));
        break;
      }
      case 'STREET_PRIDE': {
        // Flat ₹5 off
        savings = Math.min(appliedOffer.discountValue, rawCartTotal);
        break;
      }
      default: {
        savings = 0;
      }
    }
    return savings;
  }, [appliedOffer, cartItems, rawCartTotal]);

  const finalCartTotal = useMemo(() => {
    const val = rawCartTotal - discountSavings;
    return val < 0 ? 0 : val;
  }, [rawCartTotal, discountSavings]);

  const handleSelectOffer = (offer: StallOffer) => {
    if (appliedOffer?.id === offer.id) {
      setAppliedOffer(null); // Deselect
    } else {
      setAppliedOffer(offer);
    }
  };

  const handlePunchOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const finalToken = customToken ? parseInt(customToken, 10) || nextToken : nextToken;
    const finalCustomer = customerName.trim() || `Token #${finalToken}`;

    onPlaceOrder(
      finalCustomer,
      cartItems,
      finalToken,
      notes.trim() || undefined,
      discountSavings > 0 ? discountSavings : undefined,
      appliedOffer ? appliedOffer.code : undefined,
      paymentMethod
    );
    
    // reset cart
    handleClearCart();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="order-puncher-section">
      {/* LEFT PANEL: MENU SELECTOR */}
      <div className="lg:col-span-7 flex flex-col space-y-4" id="menu-selector-panel">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="search-menu-input"
              type="text"
              placeholder="Search masala tea, samosa, momos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-sm border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-sans"
            />
          </div>

          {/* Quick Clear Search */}
          {searchTerm && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1"
            >
              Clear Filter
            </button>
          )}
        </div>

        {/* Categories Scroller */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" id="category-tabs-container">
          {categories.map((cat) => (
            <button
              key={cat.value}
              id={`cat-btn-${cat.value}`}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                selectedCategory === cat.value
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div
          id="menu-grid-items"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-3 overflow-y-auto max-h-[380px] pr-2"
        >
          {filteredMenuItems.map((item) => (
            <button
              key={item.id}
              id={`menu-item-card-${item.id}`}
              type="button"
              disabled={!item.isAvailable}
              onClick={() => handleAddToCart(item)}
              className={`text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between h-32 relative ${
                item.isAvailable
                  ? 'bg-white hover:bg-slate-50 border-slate-100 hover:border-indigo-200 shadow-xs cursor-pointer active:scale-[0.98]'
                  : 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed'
              }`}
            >
              {/* Product Info */}
              <div className="w-full">
                <div className="flex justify-between items-start gap-1">
                  <span className={`text-2xs uppercase tracking-wider font-semibold ${
                    item.category === 'beverages' ? 'text-amber-600' :
                    item.category === 'snacks' ? 'text-orange-600' :
                    item.category === 'fastfood' ? 'text-rose-600' : 'text-purple-600'
                  }`}>
                    {item.category}
                  </span>
                  {!item.isAvailable && (
                    <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-gray-200 text-gray-600">
                      Sold Out
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 text-xs mt-1 font-sans line-clamp-2 md:line-clamp-1">
                  {item.name}
                </h3>
              </div>

              {/* Price & Add Indicator */}
              <div className="flex items-end justify-between mt-2 pt-2 border-t border-dashed border-gray-100 w-full">
                <span className="text-sm font-bold font-mono text-gray-950">
                  {currencySymbol}{item.price}
                </span>

                {item.isAvailable && (
                  <div className="p-1 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors duration-150">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Quantity count inside card if in basket */}
              {cart[item.id] > 0 && (
                <div className="absolute top-1 right-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-600 text-white shadow-xs">
                  {cart[item.id]}x
                </div>
              )}
            </button>
          ))}

          {filteredMenuItems.length === 0 && (
            <div id="no-menu-results" className="col-span-full py-12 text-center bg-white border border-dashed rounded-2xl p-6 text-gray-400 font-sans">
              No matching items found.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: CART & PUNCH SHEET */}
      <div className="lg:col-span-5" id="cart-booking-sheet-panel">
        <form
          onSubmit={handlePunchOrder}
          id="active-bill-form"
          className="bg-white rounded-3xl border border-gray-100 shadow-md flex flex-col h-full min-h-[520px] p-5 justify-between"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-gray-900 text-sm font-sans">Active Bill Ticket</h2>
            </div>
            {cartItems.length > 0 && (
              <button
                type="button"
                id="empty-cart-btn"
                onClick={handleClearCart}
                className="text-2xs text-rose-500 hover:text-rose-700 font-medium tracking-wide uppercase px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto max-h-[140px] py-2 space-y-2" id="cart-items-scroller">
            {cartItems.length > 0 ? (
              cartItems.map((item) => (
                <div
                  key={item.menuItem.id}
                  id={`cart-row-${item.menuItem.id}`}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="font-semibold text-xs text-gray-900 truncate font-sans">{item.menuItem.name}</p>
                    <p className="text-3xs text-gray-500 font-mono">
                      {currencySymbol}{item.menuItem.price} each • {currencySymbol}{item.menuItem.price * item.quantity}
                    </p>
                  </div>

                  {/* Quantity Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      id={`cart-decrease-${item.menuItem.id}`}
                      onClick={() => handleRemoveOne(item.menuItem.id)}
                      className="p-1 rounded-md bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold font-mono w-5 text-center text-gray-900">{item.quantity}</span>
                    <button
                      type="button"
                      id={`cart-increase-${item.menuItem.id}`}
                      onClick={() => handleAddOne(item.menuItem.id)}
                      className="p-1 rounded-md bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      id={`cart-remove-${item.menuItem.id}`}
                      onClick={() => handleRemoveFromCart(item.menuItem.id)}
                      className="p-1 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div id="cart-empty-message" className="h-full flex flex-col items-center justify-center text-center py-6 text-gray-400 font-sans space-y-2">
                <ShoppingBag className="w-8 h-8 opacity-45 stroke-[1.5]" />
                <p className="text-xs font-medium">Cart is empty.</p>
                <p className="text-[10px] text-gray-400 max-w-xs">Tap food items on the left to add them to this order receipt!</p>
              </div>
            )}
          </div>

          {/* ACTIVE RECOMMENDER ENGINE PROMPTS */}
          {recommendedOffers.length > 0 && (
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-2.5 my-1 space-y-1" id="checkout-smart-copilot">
              <div className="flex items-center gap-1.5 text-indigo-700 text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Creative Deal Alert</span>
              </div>
              {recommendedOffers.map((rec) => (
                <button
                  key={rec.code}
                  type="button"
                  id={`rec-code-btn-${rec.code}`}
                  onClick={() => {
                    const match = activeOffers.find(o => o.code === rec.code);
                    if (match) setAppliedOffer(match);
                  }}
                  className="w-full text-left font-sans text-2xs text-indigo-900 font-semibold hover:underline block truncate cursor-pointer"
                >
                  {rec.message}
                </button>
              ))}
            </div>
          )}

          {/* CREATIVE OFFERS SELECTOR CHIPS */}
          {cartItems.length > 0 && activeOffers.length > 0 && (
            <div className="py-2.5 border-t border-dashed border-gray-100" id="checkout-offers-picker">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider font-sans block mb-1.5">
                Apply Stall Promotion
              </span>
              <div className="grid grid-cols-2 gap-2">
                {activeOffers.filter(o => o.isActive).map((offer) => {
                  const isSelected = appliedOffer?.id === offer.id;
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      id={`apply-coupon-${offer.code}`}
                      onClick={() => handleSelectOffer(offer)}
                      className={`text-left p-2 rounded-xl border text-3xs font-sans transition-all flex flex-col cursor-pointer ${
                        isSelected
                          ? 'bg-amber-50 border-amber-400 text-amber-900 ring-1 ring-amber-400 shadow-3xs'
                          : 'bg-slate-50 border-slate-150 text-slate-705 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex items-center gap-1 font-extrabold truncate">
                        <span>{offer.emoji}</span>
                        <span className="truncate">{offer.badgeText}</span>
                      </div>
                      <span className="text-[9px] text-gray-500 truncate mt-0.5 font-medium">
                        {offer.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form Fields container (only active when cart has items) */}
          <div className="border-t border-gray-100 pt-3 space-y-2.5" id="cart-forms-container">
            {/* Customer Details & Token */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3 h-3 text-indigo-500" /> Customer Name
                </label>
                <input
                  id="bill-customer-name"
                  type="text"
                  placeholder="e.g. Ramesh"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  disabled={cartItems.length === 0}
                  className="py-1 px-3 w-full text-xs border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden disabled:bg-gray-50 disabled:cursor-not-allowed font-sans font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Ticket className="w-3 h-3 text-indigo-500" /> Token Code
                </label>
                <div className="relative">
                  <input
                    id="bill-token-number"
                    type="number"
                    placeholder={`Auto: ${nextToken}`}
                    value={customToken}
                    onChange={(e) => setCustomToken(e.target.value)}
                    disabled={cartItems.length === 0}
                    className="py-1 pl-3 pr-8 w-full text-xs font-mono border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden disabled:bg-gray-50 disabled:cursor-not-allowed"
                  />
                  <span className="absolute right-2.5 top-1.5 text-[9px] uppercase tracking-wider font-extrabold text-indigo-600/70">
                    Next
                  </span>
                </div>
              </div>
            </div>

            {/* Custom Notes */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3 h-3 text-indigo-500" /> Notes / Customizations
              </label>
              <input
                id="bill-notes"
                type="text"
                placeholder={appliedOffer ? `Selected Promo: ${appliedOffer.code}` : "e.g. Less Sugar, Spicy chutney..."}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={cartItems.length === 0}
                className="py-1 px-3 w-full text-xs border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden disabled:bg-gray-50 disabled:cursor-not-allowed font-sans animate-fade-in"
              />
            </div>

            {/* Practical Roadside Payment Mode Toggle Selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                🔴 Select Settlement Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="payment-mode-upi"
                  onClick={() => setPaymentMethod('UPI')}
                  disabled={cartItems.length === 0}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    paymentMethod === 'UPI'
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700 ring-1 ring-indigo-300'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span className="text-xs">📱</span> UPI (Online QR)
                </button>
                <button
                  type="button"
                  id="payment-mode-cash"
                  onClick={() => setPaymentMethod('Cash')}
                  disabled={cartItems.length === 0}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                    paymentMethod === 'Cash'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 ring-1 ring-emerald-300'
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span className="text-xs">💵</span> Cash Cash
                </button>
              </div>
            </div>
          </div>

          {/* Pricing & Order Placement Row */}
          <div className="border-t border-gray-100 pt-3.5 mt-2.5" id="cart-footer-pricing">
            {appliedOffer && discountSavings > 0 && (
              <div className="flex items-center justify-between mb-1.5 bg-yellow-50 border border-yellow-100 rounded-xl py-1.5 px-3 animate-bounce">
                <span className="text-[10px] font-bold text-yellow-800 font-sans flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-yellow-600 shrink-0" />
                  <span>Stall Offer: {appliedOffer.code} applied!</span>
                </span>
                <span className="text-xs font-bold font-mono text-yellow-800">
                  -{currencySymbol}{discountSavings}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between mb-3.5">
              <span className="text-xs font-bold text-gray-700 font-sans">Grand Total:</span>
              <div className="text-right">
                {discountSavings > 0 && (
                  <span className="text-xs text-slate-400 font-mono line-through font-bold block leading-none mb-1">
                    {currencySymbol}{rawCartTotal}
                  </span>
                )}
                <span className="text-2xl font-black font-mono text-gray-950 block leading-none">
                  {currencySymbol}{finalCartTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              id="punch-order-submit-btn"
              type="submit"
              disabled={cartItems.length === 0}
              className={`w-full py-3 px-4 rounded-xl font-bold font-sans text-xs flex justify-center items-center gap-2 transition-all shadow-md active:scale-[0.98] ${
                cartItems.length > 0
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 hover:shadow-indigo-200 cursor-pointer'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200 shadow-none'
              }`}
            >
              <Ticket className="w-4 h-4" />
              PUNCH ORDER & ASSIGN TOKEN
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

