"use client";

import React, { useState } from "react";
import { useSettleStore, TransactionType } from "@/lib/store";
import { parseTransactionWithAI } from "@/lib/gemini";
import { Sparkles, Send, Check, X, ArrowUpRight, ArrowDownLeft, HelpCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

export const QuickInput: React.FC = () => {
  const { addTransaction, geminiApiKey } = useSettleStore();
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [parsedData, setParsedData] = useState<{
    friendName: string;
    amount: number;
    type: TransactionType;
    description: string;
    rawText: string;
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Quick examples for pills
  const examples = [
    "Belanja Aiman lunch RM15",
    "Pinjam RM50 kat Ahmad",
    "Siti bayar balik RM30",
    "Aku bayar balik RM10 kat Khairul"
  ];

  const handleParse = async (textToParse: string) => {
    const text = textToParse.trim();
    if (!text) return;
    
    setIsLoading(true);
    setAiError(null);
    
    try {
      const result = await parseTransactionWithAI(text, geminiApiKey);
      if (result.success) {
        setParsedData({
          friendName: result.friendName,
          amount: result.amount,
          type: result.type,
          description: result.description,
          rawText: text
        });
      } else {
        setAiError(result.error || "Ralat tidak diketahui semasa parsing.");
      }
    } catch (e) {
      setAiError("Gagal menghubungi AI. Sila taip secara manual.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!parsedData) return;
    
    addTransaction(
      parsedData.friendName,
      parsedData.amount,
      parsedData.type,
      parsedData.description,
      true,
      parsedData.rawText
    );

    // If it's a settlement transaction, trigger a small celebration!
    if (parsedData.type.startsWith("settle")) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#8b5cf6", "#10b981", "#3b82f6"]
      });
    }

    setInputText("");
    setParsedData(null);
  };

  const updateParsedField = (field: string, value: any) => {
    if (!parsedData) return;
    setParsedData({
      ...parsedData,
      [field]: value
    });
  };

  return (
    <div className="space-y-4">
      {/* Input Bar */}
      <div className="relative glass-panel rounded-2xl p-4 shadow-lg focus-within:border-violet-500/30 transition-all duration-300">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-violet-400 animate-pulse shrink-0" />
          <input
            type="text"
            placeholder="Taip di sini... (e.g. 'Aiman belanja lunch RM15' atau 'Pinjam Siti RM50')"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleParse(inputText)}
            disabled={isLoading}
            className="w-full bg-transparent border-none text-white placeholder-slate-400 focus:outline-none text-sm md:text-base"
          />
          <button
            onClick={() => handleParse(inputText)}
            disabled={isLoading || !inputText.trim()}
            className="glass-btn glass-btn-primary p-2.5 rounded-xl shrink-0 disabled:opacity-40 disabled:hover:scale-100"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </div>

        {/* Error message */}
        {aiError && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-rose-400 mt-2 font-medium flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            {aiError}
          </motion.div>
        )}
      </div>

      {/* Suggestion Pills */}
      {!parsedData && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-slate-500 font-medium">Cuba taip:</span>
          {examples.map((ex, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(ex);
                handleParse(ex);
              }}
              disabled={isLoading}
              className="text-xs bg-white/5 border border-white/5 text-slate-300 px-3 py-1.5 rounded-full hover:bg-white/10 hover:border-violet-500/20 transition cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {/* Confirmation Card Drawer */}
      <AnimatePresence>
        {parsedData && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-panel p-5 rounded-2xl shadow-xl space-y-4 border border-violet-500/20"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h4 className="text-xs font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI Sedia Merekod
              </h4>
              <button
                onClick={() => setParsedData(null)}
                className="text-slate-400 hover:text-white p-1 hover:bg-white/5 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Kawan</label>
                <input
                  type="text"
                  value={parsedData.friendName}
                  onChange={(e) => updateParsedField("friendName", e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-sm"
                />
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Jumlah (RM)</label>
                <input
                  type="number"
                  step="0.01"
                  value={parsedData.amount || ""}
                  onChange={(e) => updateParsedField("amount", parseFloat(e.target.value) || 0)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-sm"
                />
              </div>

              {/* Description */}
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Keterangan / Kategori</label>
                <input
                  type="text"
                  value={parsedData.description}
                  onChange={(e) => updateParsedField("description", e.target.value)}
                  placeholder="Keterangan transaksi"
                  className="glass-input w-full px-3 py-2 rounded-xl text-sm"
                />
              </div>
            </div>

            {/* Transaction Type Buttons */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Status Transaksi</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => updateParsedField("type", "lend")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                    parsedData.type === "lend"
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-md"
                      : "glass-btn text-slate-300"
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5" /> Dia Hutang Kita
                </button>
                <button
                  type="button"
                  onClick={() => updateParsedField("type", "owe")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                    parsedData.type === "owe"
                      ? "bg-rose-500/20 border-rose-500/50 text-rose-400 shadow-md"
                      : "glass-btn text-slate-300"
                  }`}
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" /> Kita Hutang Dia
                </button>
                <button
                  type="button"
                  onClick={() => updateParsedField("type", "settle_lend")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                    parsedData.type === "settle_lend"
                      ? "bg-sky-500/20 border-sky-500/50 text-sky-400 shadow-md"
                      : "glass-btn text-slate-300"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" /> Dia Bayar Kita
                </button>
                <button
                  type="button"
                  onClick={() => updateParsedField("type", "settle_owe")}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                    parsedData.type === "settle_owe"
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-400 shadow-md"
                      : "glass-btn text-slate-300"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" /> Kita Bayar Dia
                </button>
              </div>
            </div>

            {/* Confirm Actions */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSave}
                disabled={!parsedData.friendName.trim() || parsedData.amount <= 0}
                className="glass-btn glass-btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" /> Simpan Transaksi
              </button>
              <button
                onClick={() => setParsedData(null)}
                className="glass-btn py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-300"
              >
                Batal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
