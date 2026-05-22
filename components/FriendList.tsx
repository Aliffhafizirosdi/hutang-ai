"use client";

import React, { useState } from "react";
import { useSettleStore, Friend } from "@/lib/store";
import { User, MessageSquare, Check, X, Copy, ExternalLink, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const FriendList: React.FC = () => {
  const { friends, settleBalance } = useSettleStore();
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [reminderTone, setReminderTone] = useState<"friendly" | "funny" | "firm">("friendly");
  const [generatedText, setGeneratedText] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Generate WhatsApp message template
  const generateMessage = (friend: Friend, tone: "friendly" | "funny" | "firm") => {
    const amt = Math.abs(friend.balance).toFixed(2);
    let msg = "";

    if (tone === "friendly") {
      msg = `Salam ${friend.name}, sorry mengganggu. Nak tanya, free tak nanti? Kalau free, boleh transfer RM${amt} hutang hari tu tak? Thank you ya! 😊`;
    } else if (tone === "funny") {
      msg = `Salam ${friend.name}! Dompet saya dah berair mata menanti RM${amt} dari awak ni. Boleh tolong selamatkan dompet saya tak? Hahaha, transfer tau kalau free! 💸😂`;
    } else if (tone === "firm") {
      msg = `Salam ${friend.name}. Boleh transfer balik RM${amt} yang pinjam hari tu tak? Perlu nak guna cash sekarang. Terima kasih.`;
    }

    setGeneratedText(msg);
  };

  const handleOpenReminder = (friend: Friend) => {
    setSelectedFriend(friend);
    generateMessage(friend, "friendly");
    setReminderTone("friendly");
  };

  const handleToneChange = (tone: "friendly" | "funny" | "firm") => {
    if (!selectedFriend) return;
    setReminderTone(tone);
    generateMessage(selectedFriend, tone);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const getInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase();
  };

  // Filter out friends with zero balance for the main list, but we can list them at the bottom if needed
  const activeFriends = friends.filter((f) => f.balance !== 0);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Ringkasan Mengikut Kawan ({activeFriends.length})
        </h3>
      </div>

      {activeFriends.length === 0 ? (
        <div className="glass-card p-6 rounded-2xl text-center space-y-2">
          <User className="w-8 h-8 text-slate-500 mx-auto opacity-40" />
          <p className="text-sm text-slate-400">Tiada kawan yang mempunyai baki hutang aktif.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeFriends.map((friend) => (
            <motion.div
              layout
              key={friend.name}
              className="glass-card p-4 rounded-xl flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-sm ${
                  friend.balance > 0 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                }`}>
                  {getInitials(friend.name)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-white truncate">{friend.name}</h4>
                  <p className={`text-xs font-medium ${
                    friend.balance > 0 ? "text-emerald-400" : "text-rose-400"
                  }`}>
                    {friend.balance > 0 ? "Dia hutang anda" : "Anda hutang dia"}{" "}
                    <span className="font-bold">RM {Math.abs(friend.balance).toFixed(2)}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {friend.balance > 0 && (
                  <button
                    onClick={() => handleOpenReminder(friend)}
                    className="glass-btn p-2 rounded-xl text-sky-400 hover:text-sky-300"
                    title="Minta Hutang via WA"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => settleBalance(friend.name)}
                  className={`glass-btn p-2 rounded-xl font-medium text-xs flex items-center gap-1 ${
                    friend.balance > 0 
                      ? "text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/30" 
                      : "text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30"
                  }`}
                  title="Settlekan Hutang"
                >
                  <Check className="w-4 h-4" />
                  <span className="hidden xs:inline">Settle</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* WhatsApp Reminder Modal */}
      <AnimatePresence>
        {selectedFriend && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFriend(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl relative z-10 space-y-4 sparkle-border"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-400" /> Penjana Mesej WhatsApp
                </h4>
                <button
                  onClick={() => setSelectedFriend(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Pilih ton suara mesej untuk dihantar kepada <span className="font-bold text-white">{selectedFriend.name}</span>:
                </p>
                
                {/* Tone Selector */}
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {(["friendly", "funny", "firm"] as const).map((tone) => (
                    <button
                      key={tone}
                      onClick={() => handleToneChange(tone)}
                      className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition ${
                        reminderTone === tone
                          ? "bg-sky-500/20 border-sky-500/50 text-sky-400"
                          : "glass-btn text-slate-300"
                      }`}
                    >
                      {tone === "friendly" ? "Sopan" : tone === "funny" ? "Kelakar" : "Tegas"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Box */}
              <div className="space-y-2">
                <textarea
                  readOnly
                  value={generatedText}
                  className="glass-input w-full h-24 px-3 py-2 rounded-xl text-xs resize-none"
                />
                
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="glass-btn flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" /> Disalin!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Salin Teks
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(generatedText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-btn glass-btn-primary flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-center"
                  >
                    Hantar Ke WhatsApp <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
