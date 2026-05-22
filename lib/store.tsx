"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type TransactionType = "owe" | "lend" | "settle_owe" | "settle_lend";

export interface Transaction {
  id: string;
  friendName: string;
  amount: number;
  type: TransactionType;
  description: string;
  date: string;
  isAI: boolean;
  rawText?: string;
}

export interface Friend {
  name: string;
  balance: number; // positive = they owe you (lend), negative = you owe them (owe)
  lastUpdated: string;
}

interface SettleState {
  transactions: Transaction[];
  friends: Friend[];
  geminiApiKey: string;
  addTransaction: (
    friendName: string,
    amount: number,
    type: TransactionType,
    description: string,
    isAI?: boolean,
    rawText?: string
  ) => void;
  deleteTransaction: (id: string) => void;
  settleBalance: (friendName: string) => void;
  setGeminiApiKey: (key: string) => void;
  exportData: () => string;
  importData: (jsonData: string) => boolean;
  clearAllData: () => void;
}

const SettleContext = createContext<SettleState | undefined>(undefined);

export const useSettleStore = () => {
  const context = useContext(SettleContext);
  if (!context) {
    throw new Error("useSettleStore must be used within a SettleProvider");
  }
  return context;
};

export const SettleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [geminiApiKey, setApiKey] = useState<string>("");
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedTransactions = localStorage.getItem("duitsettle_transactions");
      const storedApiKey = localStorage.getItem("duitsettle_gemini_key");

      if (storedTransactions) {
        setTransactions(JSON.parse(storedTransactions));
      }
      if (storedApiKey) {
        setApiKey(storedApiKey);
      }
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
    setIsLoaded(true);
  }, []);

  // Save to LocalStorage and recalculate friends whenever transactions change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("duitsettle_transactions", JSON.stringify(transactions));
      
      // Recalculate friend balances
      const friendBalances: { [key: string]: { balance: number; lastDate: string } } = {};

      // Standardize friend names (trimmed and title case for consistency)
      const cleanName = (name: string) => name.trim().replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());

      transactions.forEach((tx) => {
        const name = cleanName(tx.friendName);
        if (!friendBalances[name]) {
          friendBalances[name] = { balance: 0, lastDate: tx.date };
        }

        const amt = Number(tx.amount);
        if (tx.type === "lend") {
          friendBalances[name].balance += amt;
        } else if (tx.type === "owe") {
          friendBalances[name].balance -= amt;
        } else if (tx.type === "settle_lend") {
          // They paid you back (reduces what they owe you)
          friendBalances[name].balance -= amt;
        } else if (tx.type === "settle_owe") {
          // You paid them back (reduces what you owe them, brings your negative balance closer to 0)
          friendBalances[name].balance += amt;
        }

        if (new Date(tx.date) > new Date(friendBalances[name].lastDate)) {
          friendBalances[name].lastDate = tx.date;
        }
      });

      const updatedFriends: Friend[] = Object.keys(friendBalances).map((name) => ({
        name,
        balance: Number(friendBalances[name].balance.toFixed(2)),
        lastUpdated: friendBalances[name].lastDate,
      })).filter(f => f.name !== ""); // Filter empty names

      setFriends(updatedFriends.sort((a, b) => b.name.localeCompare(a.name)));
    } catch (e) {
      console.error("Failed to save transactions or calculate balances", e);
    }
  }, [transactions, isLoaded]);

  const addTransaction = (
    friendName: string,
    amount: number,
    type: TransactionType,
    description: string,
    isAI = false,
    rawText?: string
  ) => {
    // Clean name
    const cleanFriendName = friendName.trim().replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
    if (!cleanFriendName || amount <= 0) return;

    const newTx: Transaction = {
      id: crypto.randomUUID(),
      friendName: cleanFriendName,
      amount: Number(amount.toFixed(2)),
      type,
      description: description || (type === "owe" ? "Pinjam" : type === "lend" ? "Bagi Pinjam" : "Settle"),
      date: new Date().toISOString(),
      isAI,
      rawText,
    };

    setTransactions((prev) => [newTx, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const settleBalance = (friendName: string) => {
    const friend = friends.find((f) => f.name.toLowerCase() === friendName.toLowerCase());
    if (!friend || friend.balance === 0) return;

    const absBalance = Math.abs(friend.balance);
    // If balance is positive, they owe you. So settling means they pay you back: 'settle_lend'
    // If balance is negative, you owe them. So settling means you pay them back: 'settle_owe'
    const type: TransactionType = friend.balance > 0 ? "settle_lend" : "settle_owe";

    addTransaction(
      friendName,
      absBalance,
      type,
      `Settle semua baki hutang (${friend.balance > 0 ? "Dia bayar balik" : "Anda bayar balik"})`
    );
  };

  const setGeminiApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem("duitsettle_gemini_key", key);
  };

  const exportData = () => {
    return JSON.stringify({ transactions }, null, 2);
  };

  const importData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed && Array.isArray(parsed.transactions)) {
        // Validate items structure
        const validated = parsed.transactions.every(
          (tx: any) =>
            tx.id &&
            tx.friendName &&
            typeof tx.amount === "number" &&
            ["owe", "lend", "settle_owe", "settle_lend"].includes(tx.type) &&
            tx.date
        );
        if (validated) {
          setTransactions(parsed.transactions);
          return true;
        }
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const clearAllData = () => {
    setTransactions([]);
    setFriends([]);
    localStorage.removeItem("duitsettle_transactions");
  };

  return (
    <SettleContext.Provider
      value={{
        transactions,
        friends,
        geminiApiKey,
        addTransaction,
        deleteTransaction,
        settleBalance,
        setGeminiApiKey,
        exportData,
        importData,
        clearAllData,
      }}
    >
      {children}
    </SettleContext.Provider>
  );
};
