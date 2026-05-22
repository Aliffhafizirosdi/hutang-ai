"use client";

import React from "react";
import { useSettleStore } from "@/lib/store";
import { ArrowUpRight, ArrowDownLeft, Wallet, Landmark, TrendingUp, TrendingDown } from "lucide-react";

export const Dashboard: React.FC = () => {
  const { friends } = useSettleStore();

  // Calculate global totals
  const totalLend = friends
    .filter((f) => f.balance > 0)
    .reduce((sum, f) => sum + f.balance, 0);

  const totalOwe = friends
    .filter((f) => f.balance < 0)
    .reduce((sum, f) => sum + Math.abs(f.balance), 0);

  const netBalance = totalLend - totalOwe;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Net Balance Card */}
      <div className="glass-card md:col-span-3 p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[140px]">
        {/* Glow behind */}
        <div className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl -z-10 opacity-30 transition-all duration-500 ${
          netBalance > 0 
            ? "bg-emerald-500" 
            : netBalance < 0 
            ? "bg-rose-500" 
            : "bg-violet-500"
        }`} />

        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              Jumlah Baki Bersih
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              RM {Math.abs(netBalance).toFixed(2)}
            </h2>
          </div>
          <div className={`p-3 rounded-xl ${
            netBalance > 0 
              ? "bg-emerald-500/10 text-emerald-400" 
              : netBalance < 0 
              ? "bg-rose-500/10 text-rose-400" 
              : "bg-slate-500/10 text-slate-400"
          }`}>
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        <div className="pt-4 mt-2 border-t border-white/5 flex items-center gap-2">
          {netBalance > 0 ? (
            <>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-xs md:text-sm text-emerald-400 font-medium">
                Kawan-kawan berhutang dengan anda sebanyak <span className="font-bold">RM {netBalance.toFixed(2)}</span>
              </p>
            </>
          ) : netBalance < 0 ? (
            <>
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <p className="text-xs md:text-sm text-rose-400 font-medium">
                Anda berhutang dengan kawan-kawan sebanyak <span className="font-bold">RM {Math.abs(netBalance).toFixed(2)}</span>
              </p>
            </>
          ) : (
            <>
              <div className="w-2 h-2 rounded-full bg-slate-500" />
              <p className="text-xs md:text-sm text-slate-400 font-medium">
                Semua baki hutang telah diselesaikan! Bagus!
              </p>
            </>
          )}
        </div>
      </div>

      {/* Lend Card (Owed to Me) */}
      <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] md:text-xs text-slate-400 font-semibold uppercase tracking-wider block">
            Orang Hutang Kita
          </span>
          <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
            RM {totalLend.toFixed(2)}
          </span>
          <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-0.5 mt-1">
            <TrendingUp className="w-3 h-3" /> Boleh dikutip
          </span>
        </div>
        <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 rounded-xl">
          <ArrowUpRight className="w-5 h-5" />
        </div>
      </div>

      {/* Owe Card (You Owe Them) */}
      <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] md:text-xs text-slate-400 font-semibold uppercase tracking-wider block">
            Kita Hutang Orang
          </span>
          <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
            RM {totalOwe.toFixed(2)}
          </span>
          <span className="text-[10px] text-rose-400 font-medium flex items-center gap-0.5 mt-1">
            <TrendingDown className="w-3 h-3" /> Perlu dibayar
          </span>
        </div>
        <div className="p-3 bg-rose-500/5 border border-rose-500/10 text-rose-400 rounded-xl">
          <ArrowDownLeft className="w-5 h-5" />
        </div>
      </div>

      {/* Friends Count */}
      <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[10px] md:text-xs text-slate-400 font-semibold uppercase tracking-wider block">
            Kawan Aktif
          </span>
          <span className="text-xl md:text-2xl font-bold text-white tracking-tight">
            {friends.filter(f => f.balance !== 0).length} Orang
          </span>
          <span className="text-[10px] text-slate-400 font-medium block mt-1">
            Dalam senarai lejar
          </span>
        </div>
        <div className="p-3 bg-violet-500/5 border border-violet-500/10 text-violet-400 rounded-xl">
          <Landmark className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
