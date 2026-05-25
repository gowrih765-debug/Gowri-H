import React, { useState, useEffect } from 'react';
import { Order } from '../types';
import { Volume2, VolumeX, Bell, AlertCircle, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerDisplayProps {
  orders: Order[];
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

export const CustomerDisplay: React.FC<CustomerDisplayProps> = ({
  orders,
  voiceEnabled,
  onToggleVoice,
}) => {
  const preparingOrders = orders.filter((o) => o.status === 'preparing');
  const readyOrders = orders.filter((o) => o.status === 'ready');

  // Play a mock sound/chime and optionally use browser speech synthesis can be simulated.
  // We export this so App.tsx can use it.
  const testVoiceAlert = () => {
    // Play a dual-tone audio wave using web audio
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        
        gainNode.gain.setValueAtTime(0.1, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = audioCtx.currentTime;
      playTone(587.33, now, 0.4); // D5
      playTone(880.00, now + 0.15, 0.45); // A5

      // If speech synthesis is enabled, speak
      if (voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // stop current speech
        const utterance = new SpeechSynthesisUtterance("System audio test working. Alerts will be spoken here.");
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn('Audio Context is locked or unsupported until user clicks:', e);
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-xl flex flex-col justify-between min-h-[360px]" id="customer-board-display">
      {/* CARD HEADER */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <div>
            <h3 className="font-extrabold text-sm tracking-tight">Customer Billboard DISPLAY</h3>
            <p className="text-3xs text-slate-400 tracking-wider uppercase font-extrabold">Active Stall Monitor</p>
          </div>
        </div>

        {/* Audio Alerts Setting */}
        <button
          type="button"
          id="toggle-voice-alerts-btn"
          onClick={onToggleVoice}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-3xs font-black tracking-widest uppercase cursor-pointer transition-all ${
            voiceEnabled
              ? 'bg-indigo-600 text-indigo-50 border border-indigo-500'
              : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
          }`}
        >
          {voiceEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              VOICE ACTIVATED
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              VOICE MUTED
            </>
          )}
        </button>
      </div>

      {/* DUAL COLUMNS BOARD */}
      <div className="grid grid-cols-2 gap-4 my-5" id="billboard-lists-grid">
        {/* PREPARING COLUMN */}
        <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800/55 flex flex-col h-full min-h-[220px]" id="billboard-column-preparing">
          <h4 className="text-amber-500 text-[10px] font-black tracking-widest uppercase pb-2 border-b border-slate-800/80 mb-3 flex items-center justify-between">
            <span>🍳 Now Preparing</span>
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-3xs font-mono font-extrabold">
              {preparingOrders.length}
            </span>
          </h4>

          <div className="flex-1 overflow-y-auto max-h-[160px] pr-1 space-y-1" id="scroller-billboard-preparing">
            <AnimatePresence>
              {preparingOrders.map((o) => (
                <motion.div
                  key={o.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  id={`billboard-preparing-token-${o.tokenNumber}`}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800/70 hover:border-slate-700 transition-colors"
                >
                  <span className="font-mono font-extrabold text-sm text-slate-200 bg-slate-800/90 py-0.5 px-2 rounded-lg">
                    #{o.tokenNumber}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 font-sans max-w-[70px] truncate leading-tight">
                    {o.customerName}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>

            {preparingOrders.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-650 py-6 text-[10px] font-sans">
                No orders brewing right now
              </div>
            )}
          </div>
        </div>

        {/* READY TO PICK UP COLUMN */}
        <div className="bg-emerald-950/70 rounded-2xl p-4 border border-emerald-900/60 flex flex-col h-full min-h-[220px]" id="billboard-column-ready">
          <h4 className="text-emerald-400 text-[10px] font-black tracking-widest uppercase pb-2 border-b border-emerald-900/80 mb-3 flex items-center justify-between">
            <span>🔥 Hot & Ready</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/15 text-emerald-400 text-3xs font-mono font-extrabold">
              {readyOrders.length}
            </span>
          </h4>

          <div className="flex-1 overflow-y-auto max-h-[160px] pr-1 space-y-1.5" id="scroller-billboard-ready">
            <AnimatePresence>
              {readyOrders.map((o) => (
                <motion.div
                  key={o.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: [1, 1.05, 1] }}
                  exit={{ opacity: 0 }}
                  id={`billboard-ready-token-${o.tokenNumber}`}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-900/50 border border-emerald-500/35 hover:bg-emerald-900/75 transition-colors shadow-xs shadow-emerald-900"
                >
                  <span className="font-mono font-black text-base text-emerald-300 bg-emerald-950/90 py-0.5 px-2.5 rounded-lg border border-emerald-500/20 animate-pulse">
                    #{o.tokenNumber}
                  </span>
                  <div className="text-right min-w-0 flex-1 pl-2">
                    <span className="font-black text-xs text-emerald-250 font-sans block truncate leading-none">
                      {o.customerName}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-bold block truncate mt-0.5 leading-none">
                      Collect!
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {readyOrders.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-6 text-[10px] font-sans">
                Waiting for the next chef special
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM PANEL: SIMULATE/HELPFUL TIP */}
      <div className="border-t border-slate-800 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2" id="customer-board-footer">
        <p className="text-[10px] text-slate-400 flex items-center gap-1 leading-relaxed">
          <AlertCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>Tip: Display this dashboard window to waiting customers on a tablet or second phone!</span>
        </p>

        <button
          type="button"
          id="test-sound-chime-btn"
          onClick={testVoiceAlert}
          className="bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-750 px-2.5 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer transition-colors shrink-0"
        >
          🔊 Send System Test Chime
        </button>
      </div>
    </div>
  );
};
