"use client";

/**
 * Wallet Context Provider
 * Manages MetaMask wallet connection state across the app.
 * Supports demo mode with a fake wallet for showcasing.
 */

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useDemo } from "@/context/DemoContext";
import { DEMO_WALLETS } from "@/lib/demo-data";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const { isDemoMode } = useDemo();
  const [wallet, setWallet] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [chainId, setChainId] = useState(null);
  const [token, setToken] = useState(null);

  // Auto-connect demo wallet when demo mode is enabled
  useEffect(() => {
    if (isDemoMode && !wallet) {
      setWallet(DEMO_WALLETS.developer);
      setChainId(31337);
      setToken("demo-jwt-token");
    }
  }, [isDemoMode]);

  // Check if wallet is already connected on mount
  useEffect(() => {
    if (isDemoMode) return;
    const savedToken = localStorage.getItem("auth_token");
    const savedWallet = localStorage.getItem("wallet_address");
    if (savedToken && savedWallet) {
      setToken(savedToken);
      setWallet(savedWallet);
    }
    checkConnection();
  }, []);

  async function checkConnection() {
    if (typeof window === "undefined" || typeof window.ethereum === "undefined") return;
    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts.length > 0) {
        setWallet(accounts[0]);
        const chain = await window.ethereum.request({ method: "eth_chainId" });
        setChainId(parseInt(chain, 16));
      }
    } catch (err) {
      console.error("Check connection error:", err);
    }
  }

  const connectWallet = useCallback(async () => {
    // Demo mode: instant connect
    if (isDemoMode) {
      setWallet(DEMO_WALLETS.developer);
      setChainId(31337);
      setToken("demo-jwt-token");
      return;
    }

    if (typeof window.ethereum === "undefined") {
      alert("Please install MetaMask to use this application.");
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];
      setWallet(address);
      const chain = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(parseInt(chain, 16));

      const message = `Sign in to AI Training Marketplace\nTimestamp: ${Date.now()}`;
      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, address],
      });

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: address, signature, message }),
      });

      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("wallet_address", address);
      }
    } catch (err) {
      console.error("Connect wallet error:", err);
    } finally {
      setIsConnecting(false);
    }
  }, [isDemoMode]);

  const disconnectWallet = useCallback(() => {
    setWallet(null);
    setToken(null);
    setChainId(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("wallet_address");
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    if (isDemoMode) return;
    if (typeof window === "undefined" || typeof window.ethereum === "undefined") return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnectWallet();
      else setWallet(accounts[0]);
    };
    const handleChainChanged = (chainId) => setChainId(parseInt(chainId, 16));

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [disconnectWallet, isDemoMode]);

  return (
    <WalletContext.Provider
      value={{ wallet, isConnecting, chainId, token, connectWallet, disconnectWallet }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
