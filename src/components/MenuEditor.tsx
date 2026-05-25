import React, { useState } from 'react';
import { MenuItem } from '../types';
import { Settings, Plus, ToggleLeft, ToggleRight, Trash2, Edit2, CheckCircle } from 'lucide-react';

interface MenuEditorProps {
  menuItems: MenuItem[];
  currencySymbol: string;
  onUpdateMenu: (menu: MenuItem[]) => void;
}

export const MenuEditor: React.FC<MenuEditorProps> = ({
  menuItems,
  currencySymbol,
  onUpdateMenu,
}) => {
  // Add item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<'beverages' | 'snacks' | 'fastfood' | 'desserts'>('beverages');
  const [successMsg, setSuccessMsg] = useState('');

  // Toggles item availability
  const handleToggleAvailability = (itemId: string) => {
    const updated = menuItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, isAvailable: !item.isAvailable };
      }
      return item;
    });
    onUpdateMenu(updated);
  };

  // Handles inline price changes
  const handlePriceChange = (itemId: string, newPriceRaw: string) => {
    const p = parseFloat(newPriceRaw);
    if (isNaN(p) || p < 0) return;

    const updated = menuItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, price: p };
      }
      return item;
    });
    onUpdateMenu(updated);
  };

  // Handles adding new dish to menu
  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;

    const priceNum = parseFloat(newItemPrice);
    if (isNaN(priceNum) || priceNum <= 0) return;

    const newDish: MenuItem = {
      id: `m_${Date.now()}`,
      name: newItemName.trim(),
      price: priceNum,
      category: newItemCategory,
      isAvailable: true,
    };

    onUpdateMenu([...menuItems, newDish]);

    // Reset Form
    setNewItemName('');
    setNewItemPrice('');
    setNewItemCategory('beverages');
    setSuccessMsg('Dish added successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Handles deleting menu item
  const handleDeleteItem = (itemId: string) => {
    const updated = menuItems.filter((i) => i.id !== itemId);
    onUpdateMenu(updated);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="menu-editor-section">
      {/* LEFT: QUICK MENU MANAGER LIST */}
      <div className="lg:col-span-8 flex flex-col space-y-3" id="quick-menu-manager-column">
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-500" />
          <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider">
            Live Availability & Price Admin
          </h3>
        </div>

        {/* Scrollable menu table */}
        <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs" id="menu-table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="menu-items-table">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                  <th className="py-2.5 px-4 font-sans">Item Details</th>
                  <th className="py-2.5 px-4 font-sans text-center">Price ({currencySymbol})</th>
                  <th className="py-2.5 px-4 font-sans text-center">Status</th>
                  <th className="py-2.5 px-4 font-sans text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800 font-sans">
                {menuItems.map((item) => (
                  <tr
                    key={item.id}
                    id={`row-edit-item-${item.id}`}
                    className={`hover:bg-slate-50/50 transition-colors ${
                      !item.isAvailable ? 'bg-slate-50/30' : ''
                    }`}
                  >
                    {/* Name & Category */}
                    <td className="py-2.5 px-4 min-w-[200px]">
                      <div className="font-bold text-slate-900 leading-tight">{item.name}</div>
                      <span className="text-[10px] font-bold text-slate-400 capitalize bg-slate-100 px-1.5 py-0.5 rounded-md mt-1 inline-block">
                        {item.category}
                      </span>
                    </td>

                    {/* Price Input */}
                    <td className="py-2.5 px-4 w-[110px]">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="font-bold font-mono text-slate-400">{currencySymbol}</span>
                        <input
                          id={`input-price-${item.id}`}
                          type="number"
                          value={item.price}
                          min="0"
                          step="any"
                          onChange={(e) => handlePriceChange(item.id, e.target.value)}
                          className="w-16 text-center font-bold font-mono py-1 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </td>

                    {/* Stock Toggle */}
                    <td className="py-2.5 px-4 text-center w-[120px]">
                      <button
                        type="button"
                        id={`btn-toggle-stock-${item.id}`}
                        onClick={() => handleToggleAvailability(item.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-black cursor-pointer transition-all ${
                          item.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}
                      >
                        {item.isAvailable ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                            IN STOCK
                          </>
                        ) : (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                            SOLD OUT
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action delete */}
                    <td className="py-2.5 px-4 text-right w-[80px]">
                      <button
                        type="button"
                        id={`btn-del-item-${item.id}`}
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1 px-2 border border-transparent text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}

                {menuItems.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400 font-sans">
                      No dishes in the menu. Add some using the right-side form!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RIGHT: ADD NEW DISH FORM */}
      <div className="lg:col-span-4" id="add-dish-form-column">
        <div className="bg-slate-55 p-5 border border-slate-150 rounded-2xl h-full flex flex-col justify-between" id="add-dish-widget">
          <div>
            <h4 className="text-slate-900 border-b border-slate-200/50 pb-2 mb-4 font-black text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-600" /> Save New Stall Item
            </h4>

            <form onSubmit={handleAddDish} className="space-y-4" id="new-item-form">
              {/* Item Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider font-sans">
                  Dish / Product Name
                </label>
                <input
                  id="add-item-name-input"
                  type="text"
                  placeholder="e.g. Onion Bhajji, Hot Milk Coffee"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-sans font-medium text-slate-900"
                  required
                />
              </div>

              {/* Category selector */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider font-sans">
                  Category
                </label>
                <select
                  id="add-item-category-select"
                  value={newItemCategory}
                  onChange={(e: any) => setNewItemCategory(e.target.value)}
                  className="w-full py-2 px-3 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-sans font-medium text-slate-900"
                >
                  <option value="beverages">☕ Beverages (Tea/Juice)</option>
                  <option value="snacks">🥖 Snacks (Vada Pav, Samosa)</option>
                  <option value="fastfood">🍔 Fast Food (Burger, Momos)</option>
                  <option value="desserts">🍧 Desserts (Gulab Jamun)</option>
                </select>
              </div>

              {/* Price */}
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider font-sans">
                  Stall Selling Price ({currencySymbol})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs font-bold font-mono text-slate-400">
                    {currencySymbol}
                  </span>
                  <input
                    id="add-item-price-input"
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 25"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full py-2 pl-7 pr-3 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-mono font-bold text-slate-900"
                    required
                  />
                </div>
              </div>

              {/* Add Button */}
              <button
                id="add-item-submit-btn"
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold font-sans text-xs rounded-xl shadow-md cursor-pointer transition-colors"
              >
                Add Item to Menu
              </button>
            </form>
          </div>

          {successMsg && (
            <div
              id="dish-add-success"
              className="mt-4 flex items-center gap-1.5 p-2 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-sans"
            >
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
