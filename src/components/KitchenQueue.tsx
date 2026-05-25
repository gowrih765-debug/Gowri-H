import React, { useEffect, useState } from 'react';
import { Order, OrderStatus } from '../types';
import { Clock, Check, Bell, AlertTriangle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface KitchenQueueProps {
  orders: Order[];
  currencySymbol: string;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onPlayChime: (order: Order) => void;
}

export const KitchenQueue: React.FC<KitchenQueueProps> = ({
  orders,
  currencySymbol,
  onUpdateStatus,
  onDeleteOrder,
  onPlayChime,
}) => {
  // A simple tick to force re-render every few seconds so that order durations are updated live
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 5000); // refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const activeOrders = orders.filter((o) => o.status === 'preparing' || o.status === 'ready');

  // Helper to calculate waiting time
  const getWaitTimeText = (createdISO: string) => {
    const diffMs = Date.now() - new Date(createdISO).getTime();
    const mins = Math.floor(diffMs / 60000);
    const secs = Math.floor((diffMs % 60000) / 1000);

    if (mins < 1) {
      return `${secs}s ago`;
    }
    return `${mins}m ago`;
  };

  const isLatenessWarning = (createdISO: string) => {
    const diffMs = Date.now() - new Date(createdISO).getTime();
    return diffMs > 600000; // 10 minutes is long wait for a quick roadside stall!
  };

  return (
    <div className="flex flex-col space-y-4" id="kitchen-queue-parent">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-slate-900 text-sm font-sans tracking-tight">
          Active Live Queue ({activeOrders.length} tickets)
        </h2>
        <div className="flex gap-2">
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
            Preparing
          </span>
          <span className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping"></span>
            Ready/Waiting
          </span>
        </div>
      </div>

      {/* QUEUE CARDS ROW */}
      <div
        id="active-queue-cards-wrapper"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto max-h-[480px] p-0.5"
      >
        <AnimatePresence mode="popLayout">
          {activeOrders.map((order) => {
            const isLate = isLatenessWarning(order.createdAt) && order.status === 'preparing';
            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                key={order.id}
                id={`kitchen-card-${order.id}`}
                className={`rounded-2xl border p-4.5 flex flex-col justify-between shadow-xs transition-colors duration-200 relative ${
                  order.status === 'ready'
                    ? 'bg-emerald-50 border-emerald-200 shadow-md'
                    : isLate
                    ? 'bg-red-50 border-red-300 animate-pulse shadow-sm'
                    : 'bg-white border-slate-150'
                }`}
              >
                {/* Header: Token, Customer details & Wait time */}
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-extrabold font-mono text-slate-950 bg-slate-100/80 px-2.5 py-1 rounded-xl">
                        #{order.tokenNumber}
                      </span>
                      <div className="min-w-0">
                        <span className="font-extrabold text-xs text-slate-800 font-sans block truncate max-w-[120px]">
                          {order.customerName}
                        </span>
                        <span className="text-3xs text-slate-500 font-sans uppercase font-bold tracking-wide">
                          Ticket ID: {order.id.slice(-4)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Clock className={`w-3 h-3 ${isLate ? 'text-rose-600' : 'text-slate-400'}`} />
                      <span className={`text-[10px] font-bold font-mono ${isLate ? 'text-rose-600' : 'text-slate-500'}`}>
                        {getWaitTimeText(order.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div className="mt-4 border-t border-dashed border-gray-150 pt-2.5 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-slate-800 font-sans">
                        <span className="font-semibold block truncate pr-2 max-w-[190px]">
                          {item.menuItem.name}
                        </span>
                        <span className="font-bold font-mono text-slate-950 whitespace-nowrap">
                          x{item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Highlights notes / customizations */}
                  {order.notes && (
                    <div className="mt-3 flex items-start gap-1.5 p-2 bg-yellow-50 border border-yellow-200/60 rounded-xl text-yellow-800 text-[11px] font-medium leading-tight">
                      <AlertTriangle className="w-4 h-4 text-yellow-600 shrink-0" />
                      <div>
                        <strong className="block text-2xs uppercase tracking-wider font-extrabold text-yellow-600">Note:</strong>
                        {order.notes}
                      </div>
                    </div>
                  )}

                  {/* Highlights applied creative offer details */}
                  {order.appliedOfferId && (
                    <div className="mt-2 text-right">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-50 border border-pink-100 text-pink-700 text-3xs font-black uppercase tracking-widest leading-none">
                        <span>⚡ {order.appliedOfferId} Applied</span>
                        {order.discountApplied && (
                          <span className="text-pink-800 font-mono font-bold">
                            (-{currencySymbol}{order.discountApplied})
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Payment method trace indicator */}
                  <div className="mt-2.5 pt-2 border-t border-dashed border-slate-100/50 flex items-center justify-between">
                    <span className="text-[10px] font-extrabold tracking-wider uppercase text-slate-400 font-sans">Payment Mode</span>
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black font-sans uppercase tracking-wider flex items-center gap-1 border ${
                      (order.paymentMethod || 'Cash') === 'UPI' 
                        ? 'bg-blue-50 border-blue-100 text-blue-700' 
                        : 'bg-emerald-50 border-emerald-100 text-emerald-700'
                    }`}>
                      {(order.paymentMethod || 'Cash') === 'UPI' ? '📱 UPI Done' : '💵 Cash Recd'}
                    </span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-xs font-bold font-mono text-slate-950">
                    {currencySymbol}{order.total}
                  </div>

                  <div className="flex gap-1.5">
                    {order.status === 'preparing' ? (
                      <button
                        type="button"
                        id={`btn-ready-${order.id}`}
                        onClick={() => {
                          onUpdateStatus(order.id, 'ready');
                        }}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-sans text-2xs px-3 py-1.5 rounded-lg shadow-xs cursor-pointer active:scale-95 transition-all"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        MARK READY
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          id={`btn-reannounce-${order.id}`}
                          onClick={() => onPlayChime(order)}
                          title="Call customer again"
                          className="p-1 px-2 border border-emerald-300 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold text-2xs hover:scale-105 active:scale-95 transition-all flex items-center gap-1"
                        >
                          <Bell className="w-3.5 h-3.5" />
                          ANNOUNCE
                        </button>
                        <button
                          type="button"
                          id={`btn-served-${order.id}`}
                          onClick={() => onUpdateStatus(order.id, 'served')}
                          className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold font-sans text-2xs px-3 py-1.5 rounded-lg shadow-xs cursor-pointer active:scale-95 transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          SERVED
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      id={`btn-cancel-${order.id}`}
                      onClick={() => onDeleteOrder(order.id)}
                      title="Cancel Order"
                      className="p-1.5 bg-slate-100 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {activeOrders.length === 0 && (
          <div
            id="kitchen-queue-empty"
            className="col-span-full py-16 text-center bg-white p-8 border border-dashed rounded-3xl text-gray-400 font-sans flex flex-col justify-center items-center space-y-2"
          >
            <Clock className="w-10 h-10 stroke-[1.2] opacity-45" />
            <p className="text-sm font-semibold">No active orders in preparation.</p>
            <p className="text-xs text-gray-400 max-w-sm">
              Use the checkout sheet on the left to punch a food ticket. It will instantly show up here!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
