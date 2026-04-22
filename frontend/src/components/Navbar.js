"use client";

/**
 * Navbar Component
 * Fixed top navigation with wallet connection, page links, and demo mode toggle.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/submit-job", label: "Submit Job", icon: "⊕" },
  { href: "/gpu-nodes", label: "GPU Nodes", icon: "⬡" },
  { href: "/rewards", label: "Rewards", icon: "◆" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { wallet, isConnecting, connectWallet, disconnectWallet } = useWallet();
  const { isDemoMode, enableDemo, disableDemo } = useDemo();

  const shortAddress = wallet
    ? `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
    : "";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-surface-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm group-hover:shadow-lg group-hover:shadow-primary-500/30 transition-all">
              AI
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:block">
              NeuralMesh
            </span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  pathname === link.href
                    ? "bg-primary-500/15 text-primary-300 border border-primary-500/20"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="mr-1.5">{link.icon}</span>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side: Demo Toggle + Wallet */}
          <div className="flex items-center gap-3">
            {/* Demo Mode Toggle */}
            {isDemoMode ? (
              <button
                onClick={disableDemo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                DEMO MODE
              </button>
            ) : (
              <button
                onClick={enableDemo}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-amber-300 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/20 transition-all"
              >
                ▶ Try Demo
              </button>
            )}

            {/* Wallet Button */}
            {wallet ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent-500/10 border border-accent-500/20">
                  <div className="w-2 h-2 rounded-full bg-accent-400 animate-pulse" />
                  <span className="text-xs font-mono text-accent-400">
                    {shortAddress}
                  </span>
                </div>
                <button
                  onClick={() => { disconnectWallet(); if (isDemoMode) disableDemo(); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-all"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="btn-primary text-sm !py-2 !px-4"
              >
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden border-t border-white/5">
        <div className="flex overflow-x-auto px-4 py-2 gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                pathname === link.href
                  ? "bg-primary-500/15 text-primary-300"
                  : "text-gray-500 hover:text-white"
              }`}
            >
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
