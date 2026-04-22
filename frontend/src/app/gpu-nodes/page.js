"use client";

/**
 * GPU Nodes Page – with demo mode support
 * Table of registered GPU nodes with specs and status.
 */

import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";
import { api } from "@/lib/api";
import { DEMO_NODES } from "@/lib/demo-data";

export default function GPUNodesPage() {
  const { wallet } = useWallet();
  const { isDemoMode } = useDemo();
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [form, setForm] = useState({ gpuModel: "", vram: "", cudaCores: "" });
  const [registering, setRegistering] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  useEffect(() => {
    fetchNodes();
  }, [isDemoMode]);

  async function fetchNodes() {
    if (isDemoMode) {
      await new Promise((r) => setTimeout(r, 500));
      setNodes(DEMO_NODES);
      setLoading(false);
      return;
    }
    try {
      const data = await api.getNodes();
      setNodes(data);
    } catch (err) {
      console.error("Fetch nodes error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setRegistering(true);
    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 1200));
        const newNode = {
          id: "node_new_" + Date.now(),
          gpuModel: form.gpuModel,
          vram: form.vram,
          cudaCores: parseInt(form.cudaCores) || null,
          status: "ACTIVE",
          registeredAt: new Date().toISOString(),
          user: { wallet: wallet, reputation: 50 },
        };
        setNodes((prev) => [newNode, ...prev]);
        setRegisterSuccess(true);
        setTimeout(() => {
          setShowRegister(false);
          setRegisterSuccess(false);
          setForm({ gpuModel: "", vram: "", cudaCores: "" });
        }, 1500);
        return;
      }
      await api.registerNode(form);
      setShowRegister(false);
      setForm({ gpuModel: "", vram: "", cudaCores: "" });
      fetchNodes();
    } catch (err) {
      alert(err.message);
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            <span className="gradient-text">GPU</span> Nodes
          </h1>
          <p className="text-gray-400 mt-1">
            Browse and register compute nodes in the marketplace.
          </p>
        </div>
        {wallet && (
          <button
            onClick={() => setShowRegister(!showRegister)}
            className="btn-primary"
          >
            {showRegister ? "Cancel" : "+ Register Node"}
          </button>
        )}
      </div>

      {/* ─── Registration Form ───────────────────────── */}
      {showRegister && (
        <form onSubmit={handleRegister} className="glass-card p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4">Register Your GPU Node</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="input-label">GPU Model</label>
              <input
                type="text"
                value={form.gpuModel}
                onChange={(e) => setForm({ ...form, gpuModel: e.target.value })}
                placeholder="NVIDIA RTX 4090"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="input-label">VRAM</label>
              <input
                type="text"
                value={form.vram}
                onChange={(e) => setForm({ ...form, vram: e.target.value })}
                placeholder="24 GB"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="input-label">CUDA Cores</label>
              <input
                type="number"
                value={form.cudaCores}
                onChange={(e) => setForm({ ...form, cudaCores: e.target.value })}
                placeholder="16384"
                className="input-field"
              />
            </div>
          </div>
          {registerSuccess ? (
            <div className="mt-4 rounded-lg bg-accent-500/10 border border-accent-500/20 p-3 text-center text-accent-400 font-medium">
              ✅ Node registered successfully on blockchain!
            </div>
          ) : (
            <button
              type="submit"
              disabled={registering}
              className="btn-primary mt-4 disabled:opacity-50"
            >
              {registering ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Registering on blockchain...
                </span>
              ) : (
                "Register Node on Blockchain"
              )}
            </button>
          )}
        </form>
      )}

      {/* ─── Stats Row ───────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <p className="stat-label">Total Nodes</p>
          <p className="stat-value text-primary-300">{nodes.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Active Nodes</p>
          <p className="stat-value text-accent-400">
            {nodes.filter((n) => n.status === "ACTIVE").length}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Training Now</p>
          <p className="stat-value text-amber-300">
            {nodes.filter((n) => n.status === "TRAINING").length}
          </p>
        </div>
      </div>

      {/* ─── Nodes Table ─────────────────────────────── */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold mb-4">Registered Nodes</h2>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-lg shimmer" />
            ))}
          </div>
        ) : nodes.length === 0 ? (
          <p className="text-gray-500 text-sm py-8 text-center">
            No GPU nodes registered yet. Be the first to contribute!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-white/5">
                  <th className="pb-3 font-medium">Wallet</th>
                  <th className="pb-3 font-medium">GPU Model</th>
                  <th className="pb-3 font-medium">VRAM</th>
                  <th className="pb-3 font-medium">CUDA Cores</th>
                  <th className="pb-3 font-medium">Reputation</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => (
                  <tr key={node.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="py-3 font-mono text-xs text-gray-400">
                      {node.user?.wallet
                        ? `${node.user.wallet.slice(0, 6)}...${node.user.wallet.slice(-4)}`
                        : "—"}
                    </td>
                    <td className="py-3 text-white font-medium">{node.gpuModel}</td>
                    <td className="py-3 text-gray-300">{node.vram}</td>
                    <td className="py-3 text-gray-400">{node.cudaCores || "—"}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-surface-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-1000"
                            style={{ width: `${node.user?.reputation || 50}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-400">{node.user?.reputation || 50}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`badge-${
                          node.status === "ACTIVE"
                            ? "active"
                            : node.status === "TRAINING"
                            ? "pending"
                            : "inactive"
                        }`}
                      >
                        {node.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
