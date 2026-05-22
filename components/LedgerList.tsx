"use client";

import React, { useState } from "react";
import { useSettleStore, Transaction } from "@/lib/store";
import { Trash2, Search, Sparkles, ArrowUpRight, ArrowDownLeft, CheckCircle2, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const LedgerList: React.FC = () => {
  const { transactions, deleteTransaction } = useSettleStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "lend" | "owe" | "settle">("all");

  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString("ms-MY", {
      day: "numeric",
      month: "short",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case "lend":
        return {
          icon: <ArrowUpRight className="w-3 h-3 text-emerald-400" />,
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          label: "Lend"
        };
      case "owe":
        return {
          icon: <ArrowDownLeft className="w-3 h-3 text-rose-400" />,
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/20",
          label: "Owe"
        };
      case "settle_lend":
        return {
          icon: <CheckCircle2 className="w-3 h-3 text-sky-400" />,
          bg: "bg-sky-500/10 text-sky-400 border-sky-500/20",
          label: "Settled (In)"
        };
      case "settle_owe":
        return {
          icon: <CheckCircle2 className="w-3 h-3 text-amber-400" />,
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
          label: "Settled (Out)"
        };
      default:
        return {
          icon: null,
          bg: "bg-slate-500/10 text-slate-400 border-slate-500/20",
          label: "Unknown"
        };
    }
  };

  // Filter & Search Logic
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.friendName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterType === "all") return matchesSearch;
    if (filterType === "lend") return matchesSearch && tx.type === "lend";
    if (filterType === "owe") return matchesSearch && tx.type === "owe";
    if (filterType === "settle") return matchesSearch && tx.type.startsWith("settle");
    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Header and Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Rekod Sejarah Transaksi ({filteredTransactions.length})
        </h3>
        
        {/* Type Filter Pills */}
        <div className="flex flex-wrap gap-1 bg-white/[0.02] border border-white/5 p-1 rounded-xl w-fit">
          {(["all", "lend", "owe", "settle"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                filterType === type
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {type === "all" ? "Semua" : type === "lend" ? "Kita Bagi" : type === "owe" ? "Kita Hutang" : "Selesai"}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Cari nama kawan atau keterangan..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="glass-input w-full pl-9 pr-4 py-2 rounded-xl text-xs"
        />
      </div>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <div className="glass-card p-8 rounded-2xl text-center space-y-2">
          <Calendar className="w-8 h-8 text-slate-500 mx-auto opacity-40" />
          <p className="text-sm text-slate-400">Tiada rekod transaksi dijumpai.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {filteredTransactions.map((tx) => {
              const badge = getBadgeStyle(tx.type);
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  key={tx.id}
                  className="glass-card p-3.5 rounded-xl flex items-center justify-between gap-3 border border-white/[0.03]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5">{badge.icon}</div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-sm text-white truncate">
                          {tx.friendName}
                        </span>
                        
                        {/* Type Badge */}
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${badge.bg}`}>
                          {badge.label}
                        </span>

                        {/* AI Parsed Icon Badge */}
                        {tx.isAI && (
                          <span
                            title={`Diproses oleh AI: "${tx.rawText}"`}
                            className="bg-violet-500/10 text-violet-400 border border-violet-500/20 p-0.5 rounded-full flex items-center justify-center cursor-help"
                          >
                            <Sparkles className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xs text-slate-300 truncate max-w-[200px] sm:max-w-md">
                        {tx.description}
                      </p>
                      
                      <p className="text-[10px] text-slate-500 font-medium">
                        {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`font-bold text-sm md:text-base ${
                      tx.type === "lend" || tx.type === "settle_owe"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}>
                      RM {tx.amount.toFixed(2)}
                    </span>
                    
                    <button
                      onClick={() => deleteTransaction(tx.id)}
                      className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/5 transition"
                      title="Padam rekod"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
