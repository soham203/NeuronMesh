"use client";

/**
 * Rewards Dashboard Page – with demo mode
 * Shows reward history, total earnings, and claim interface.
 */

import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";
import { api } from "@/lib/api";
import { DEMO_REWARDS, DEMO_REWARD_STATS } from "@/lib/demo-data";

export default function RewardsPage() {
  const { wallet } = useWallet();
  const { isDemoMode } = useDemo();
  const [rewardData, setRewardData] = useState({ rewards: [], total: 0 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    if (isDemoMode) {
      setTimeout(() => {
        setRewardData(DEMO_REWARDS);
        setStats(DEMO_REWARD_STATS);
        setLoading(false);
      }, 500);
      return;
    }
    if (wallet) fetchRewards();
    else setLoading(false);
  }, [wallet, isDemoMode]);

  async function fetchRewards() {
    try {
      const [rewards, rewardStats] = await Promise.allSettled([
        api.getRewards(),
        api.getRewardStats(),
      ]);
      if (rewards.status === "fulfilled") setRewardData(rewards.value);
      if (rewardStats.status === "fulfilled") setStats(rewardStats.value);
    } catch (err) {
      console.error("Fetch rewards error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleClaim() {
    setClaiming(true);
    // Simulate blockchain transaction
    await new Promise((r) => setTimeout(r, 2000));
    setClaiming(false);
    setClaimed(true);
    setTimeout(() => setClaimed(false), 3000);
  }

  if (!wallet) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
        <p className="text-gray-400">Connect your wallet to view your rewards.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          <span className="gradient-text-green">Rewards</span> Dashboard
        </h1>
        <p className="text-gray-400 mt-1">Track your earnings from GPU contributions.</p>
      </div>

      {/* ─── Summary Cards ───────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="stat-card">
          <p className="stat-label">Total Earned</p>
          <p className="stat-value gradient-text-green">
            {loading ? "—" : `${rewardData.total.toFixed(2)} AITR`}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Payouts</p>
          <p className="stat-value text-primary-300">
            {loading ? "—" : rewardData.rewards.length}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Platform Total Distributed</p>
          <p className="stat-value text-amber-300">
            {loading || !stats ? "—" : `${stats.totalDistributed?.toFixed(0) || 0} AITR`}
          </p>
        </div>
      </div>

      {/* ─── Token Balance Card ──────────────────────── */}
      <div className="glass-card p-8 mb-8 text-center relative overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-accent-500/10 rounded-full blur-3xl" />

        <div className="relative z-10">
          <p className="text-sm text-gray-400 mb-2">Your AITR Token Balance</p>
          <p className="text-6xl font-bold gradient-text-green mb-2">
            {loading ? "—" : rewardData.total.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mb-1">AITR Tokens</p>
          <p className="text-xs text-gray-600 font-mono">{wallet}</p>

          <div className="mt-6 flex justify-center gap-4">
            <button
              onClick={handleClaim}
              disabled={claiming || claimed}
              className="btn-primary !py-3 !px-8 disabled:opacity-50"
            >
              {claiming ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Processing tx...
                </span>
              ) : claimed ? (
                "✅ Claimed!"
              ) : (
                "Claim Rewards"
              )}
            </button>
            <button className="btn-secondary !py-3 !px-8">
              View on Explorer
            </button>
          </div>
        </div>
      </div>

      {/* ─── Reward History Table ─────────────────────── */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold mb-4">Reward History</h2>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded shimmer" />
            ))}
          </div>
        ) : rewardData.rewards.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-4xl mb-4 block">💎</span>
            <p className="text-gray-400">No rewards yet.</p>
            <p className="text-sm text-gray-500 mt-1">
              Contribute GPU compute to training jobs to start earning AITR tokens.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-white/5">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rewardData.rewards.map((reward) => (
                  <tr key={reward.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="py-3 text-gray-400 text-xs">
                      {new Date(reward.claimedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-accent-400 font-semibold">
                      +{reward.amount.toFixed(2)} AITR
                    </td>
                    <td className="py-3">
                      {reward.txHash ? (
                        <span className="font-mono text-xs text-primary-400">
                          {reward.txHash.slice(0, 14)}...
                        </span>
                      ) : (
                        <span className="text-gray-500 text-xs">Pending</span>
                      )}
                    </td>
                    <td className="py-3">
                      <span className={reward.txHash ? "badge-completed" : "badge-pending"}>
                        {reward.txHash ? "Claimed" : "Pending"}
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
