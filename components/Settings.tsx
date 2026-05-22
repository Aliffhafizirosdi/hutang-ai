"use client";

import React, { useState } from "react";
import { useSettleStore } from "@/lib/store";
import { Key, Download, Upload, Trash2, ShieldAlert, Check, X, Database } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose }) => {
  const {
    geminiApiKey,
    setGeminiApiKey,
    exportData,
    importData,
    clearAllData,
    addTransaction
  } = useSettleStore();

  const [apiKey, setKey] = useState(geminiApiKey);
  const [importText, setImportText] = useState("");
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSaveKey = () => {
    setGeminiApiKey(apiKey.trim());
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleExport = () => {
    const dataStr = exportData();
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `duitsettle_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const success = importData(importText.trim());
    if (success) {
      setImportStatus("success");
      setImportText("");
      setTimeout(() => {
        setImportStatus("idle");
        onClose();
      }, 1500);
    } else {
      setImportStatus("error");
      setTimeout(() => setImportStatus("idle"), 3000);
    }
  };

  const handleLoadDemoData = () => {
    clearAllData();
    
    // Add some interesting demo transactions
    const demoTxs = [
      { name: "Aiman", amount: 50, type: "owe" as const, desc: "Pinjam bayar futsal" },
      { name: "Aiman", amount: 15, type: "lend" as const, desc: "Belanja nasi lemak lunch" },
      { name: "Siti", amount: 120, type: "lend" as const, desc: "Bagi pinjam tiket konsert" },
      { name: "Khairul", amount: 45, type: "owe" as const, desc: "Share petrol balik kampung" },
      { name: "Siti", amount: 50, type: "settle_lend" as const, desc: "Siti bayar balik sikit" },
    ];

    // Add with small intervals so dates are slightly spread
    demoTxs.forEach((tx, idx) => {
      setTimeout(() => {
        addTransaction(tx.name, tx.amount, tx.type, tx.desc, false, "Demo Input");
      }, idx * 100);
    });

    onClose();
  };

  const handleReset = () => {
    clearAllData();
    setShowConfirmReset(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative z-10 sparkle-border"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/[0.01]">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-violet-400" /> Tetapan & Data
              </h3>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Gemini API Section */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-violet-400" /> Gemini API Key (Google AI Studio)
                </label>
                <p className="text-xs text-slate-400">
                  Masukkan Gemini API Key anda untuk parse ayat hutang secara automatik. Dapatkan secara percuma di Google AI Studio.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="AI_Syxxxxxxxx..."
                    value={apiKey}
                    onChange={(e) => setKey(e.target.value)}
                    className="glass-input flex-1 px-3 py-2 rounded-xl text-sm"
                  />
                  <button
                    onClick={handleSaveKey}
                    className="glass-btn glass-btn-primary px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    {isSaved ? <Check className="w-4 h-4" /> : "Simpan"}
                  </button>
                </div>
              </div>

              <hr className="border-white/5" />

              {/* Data Import/Export */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Sandaran Data (Backup)
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={handleExport}
                    className="glass-btn flex-1 py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4 text-emerald-400" /> Eksport Fail JSON
                  </button>
                  <button
                    onClick={handleLoadDemoData}
                    className="glass-btn flex-1 py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-2 hover:border-violet-500/30"
                  >
                    <Database className="w-4 h-4 text-violet-400" /> Isi Data Demo
                  </button>
                </div>

                <div className="space-y-2">
                  <textarea
                    placeholder="Paste kod JSON backup di sini untuk import..."
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    className="glass-input w-full h-20 px-3 py-2 rounded-xl text-xs font-mono resize-none"
                  />
                  <button
                    onClick={handleImport}
                    disabled={!importText.trim()}
                    className="glass-btn w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {importStatus === "idle" && (
                      <>
                        <Upload className="w-4 h-4 text-sky-400" /> Import Data
                      </>
                    )}
                    {importStatus === "success" && (
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                        <Check className="w-4 h-4" /> Import Berjaya!
                      </span>
                    )}
                    {importStatus === "error" && (
                      <span className="text-red-400 flex items-center gap-1 font-semibold">
                        <ShieldAlert className="w-4 h-4" /> Ralat JSON tidak sah!
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <hr className="border-white/5" />

              {/* Danger Zone */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-rose-400 uppercase tracking-wider block">
                  Zon Bahaya
                </label>
                
                {!showConfirmReset ? (
                  <button
                    onClick={() => setShowConfirmReset(true)}
                    className="glass-btn w-full py-2.5 rounded-xl text-xs font-bold text-rose-400 border-rose-500/10 hover:bg-rose-500/10 hover:border-rose-500/30 flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Set Semula Semua Data
                  </button>
                ) : (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-3">
                    <p className="text-xs text-rose-300 flex items-start gap-1.5">
                      <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
                      Adakah anda pasti? Semua transaksi dan kawan akan dipadamkan selama-lamanya dari pelayar ini!
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleReset}
                        className="glass-btn flex-1 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 border-none text-white"
                      >
                        Ya, Padam Semua
                      </button>
                      <button
                        onClick={() => setShowConfirmReset(false)}
                        className="glass-btn flex-1 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
