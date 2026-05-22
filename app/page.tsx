"use client";

import React, { useState } from "react";
import { QuickInput } from "@/components/QuickInput";
import { Dashboard } from "@/components/Dashboard";
import { FriendList } from "@/components/FriendList";
import { LedgerList } from "@/components/LedgerList";
import { Settings } from "@/components/Settings";
import { Sparkles, Settings as SettingsIcon, Code, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header Navigation */}
      <header className="border-b border-white/5 py-4 bg-[#030014]/65 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-violet-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-violet-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg md:text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-violet-400 bg-clip-text text-transparent">
                HutangAI
              </span>
              <span className="text-[10px] text-violet-400 font-semibold block leading-none">
                DuitSettle
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="glass-btn p-2 rounded-xl hover:text-violet-400 transition"
              title="Tetapan"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 md:py-10 space-y-8">
        
        {/* Intro Banner */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center md:text-left space-y-2 max-w-2xl"
        >
          <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Urus & Settlekan Hutang Dengan <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI Pintar</span>
          </h1>
          <p className="text-sm text-slate-400 font-medium">
            Sebut atau taip secara semulajadi. Contoh: <code className="text-violet-300 bg-violet-950/40 px-1.5 py-0.5 rounded border border-violet-800/20">Aiman belanja lunch RM15</code> dan biar AI selesaikan lejar anda.
          </p>
        </motion.div>

        {/* AI Quick Input */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <QuickInput />
        </motion.section>

        {/* Dashboard Analytics */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Dashboard />
        </motion.section>

        {/* Ledger Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Friends summary column (Left) */}
          <div className="lg:col-span-5 space-y-6">
            <FriendList />
          </div>

          {/* Ledger history column (Right) */}
          <div className="lg:col-span-7 space-y-6">
            <LedgerList />
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 mt-12 bg-black/40 text-center">
        <div className="max-w-6xl mx-auto px-4 space-y-4">
          <p className="text-xs text-slate-500 font-medium">
            HutangAI &copy; {new Date().getFullYear()} • Dibuat dengan 💜 di Malaysia.
          </p>
          <div className="flex justify-center gap-4 text-slate-500 text-xs">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-white transition flex items-center gap-1 font-semibold"
            >
              <Code className="w-4 h-4" /> GitHub Portfolio
            </a>
            <span>•</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-white transition flex items-center gap-1 font-semibold"
            >
              <SettingsIcon className="w-3.5 h-3.5" /> Tetapan AI
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal Drawer */}
      <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}
