"use client";

/**
 * Dashboard Page
 * Overview cards: active jobs, total rewards, node count, recent activity.
 * Supports demo mode with realistic mock data.
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";
import { api } from "@/lib/api";
import { DEMO_JOBS, DEMO_NODES, DEMO_REWARDS } from "@/lib/demo-data";

export default function DashboardPage() {
  const { wallet } = useWallet();
  const { isDemoMode } = useDemo();
  const [jobs, setJobs] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [rewardData, setRewardData] = useState({ rewards: [], total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (isDemoMode) {
        // Use mock data
        await new Promise((r) => setTimeout(r, 600)); // Simulate loading
        setJobs(DEMO_JOBS);
        setNodes(DEMO_NODES);
        setRewardData(DEMO_REWARDS);
        setLoading(false);
        return;
      }

      try {
        const [jobsRes, nodesRes, rewardsRes] = await Promise.allSettled([
          api.getJobs(),
          api.getNodes(),
          api.getRewards(),
        ]);
        if (jobsRes.status === "fulfilled") setJobs(jobsRes.value);
        if (nodesRes.status === "fulfilled") setNodes(nodesRes.value);
        if (rewardsRes.status === "fulfilled") setRewardData(rewardsRes.value);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    if (wallet) fetchData();
    else setLoading(false);
  }, [wallet, isDemoMode]);

  const activeJobs = jobs.filter((j) => j.status === "IN_PROGRESS").length;
  const completedJobs = jobs.filter((j) => j.status === "COMPLETED").length;
  const activeNodes = nodes.filter((n) => n.status === "ACTIVE" || n.status === "TRAINING").length;

  const statCards = [
    {
      label: "Active Jobs",
      value: activeJobs,
      icon: "⚡",
      color: "from-primary-500 to-primary-700",
      textColor: "text-primary-300",
    },
    {
      label: "Completed Jobs",
      value: completedJobs,
      icon: "✓",
      color: "from-accent-500 to-accent-600",
      textColor: "text-accent-400",
    },
    {
      label: "GPU Nodes Online",
      value: activeNodes,
      icon: "⬡",
      color: "from-blue-500 to-blue-700",
      textColor: "text-blue-300",
    },
    {
      label: "Total Rewards",
      value: `${rewardData.total.toFixed(1)} AITR`,
      icon: "◆",
      color: "from-amber-500 to-orange-600",
      textColor: "text-amber-300",
    },
  ];

  if (!wallet) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
        <p className="text-gray-400">
          Please connect your MetaMask wallet or try the demo mode to access the dashboard.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Demo banner */}
      {isDemoMode && (
        <div className="mb-6 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 flex items-center gap-3">
          <span className="text-amber-400 text-lg">🎮</span>
          <p className="text-sm text-amber-300">
            <strong>Demo Mode Active</strong> — You&apos;re viewing simulated data. All features are interactive!
          </p>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Welcome back, <span className="gradient-text">{wallet.slice(0, 8)}...</span>
        </h1>
        <p className="text-gray-400 mt-1">Here&apos;s your training marketplace overview.</p>
      </div>

      {/* ─── Stat Cards ──────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-6 h-28 shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card) => (
            <div key={card.label} className="stat-card group">
              <div className="flex items-start justify-between">
                <div>
                  <p className="stat-label">{card.label}</p>
                  <p className={`stat-value ${card.textColor} mt-2`}>{card.value}</p>
                </div>
                <span className="text-2xl opacity-60 group-hover:opacity-100 transition-opacity">
                  {card.icon}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Quick Actions ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link href="/submit-job" className="glass-card p-6 hover:border-primary-500/30 transition-all group">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <span className="text-2xl">🧠</span> Submit Training Job
          </h3>
          <p className="text-sm text-gray-400 mt-2">
            Upload a model, configure training parameters, and start distributed training.
          </p>
          <span className="text-primary-400 text-sm mt-3 inline-block group-hover:translate-x-1 transition-transform">
            Get started →
          </span>
        </Link>

        <Link href="/gpu-nodes" className="glass-card p-6 hover:border-accent-500/30 transition-all group">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <span className="text-2xl">⬡</span> Register GPU Node
          </h3>
          <p className="text-sm text-gray-400 mt-2">
            Contribute your GPU power and earn AITR token rewards for training AI models.
          </p>
          <span className="text-accent-400 text-sm mt-3 inline-block group-hover:translate-x-1 transition-transform">
            Start earning →
          </span>
        </Link>
      </div>

      {/* ─── Recent Jobs ─────────────────────────────── */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-semibold mb-4">Recent Training Jobs</h2>
        {jobs.length === 0 ? (
          <p className="text-gray-500 text-sm py-4 text-center">
            No training jobs yet. Create your first job to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-white/5">
                  <th className="pb-3 font-medium">Job ID</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Budget</th>
                  <th className="pb-3 font-medium">Contributions</th>
                  <th className="pb-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {jobs.slice(0, 5).map((job) => (
                  <tr key={job.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="py-3">
                      <Link href={`/training/${job.id}`} className="text-primary-400 hover:underline font-mono text-xs">
                        {job.id.slice(0, 12)}...
                      </Link>
                    </td>
                    <td className="py-3">
                      <span className={`badge-${job.status === "COMPLETED" ? "completed" : job.status === "IN_PROGRESS" ? "active" : "pending"}`}>
                        {job.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 text-gray-300">{job.budget} AITR</td>
                    <td className="py-3 text-gray-400">{job._count?.contributions || 0}</td>
                    <td className="py-3 text-gray-500 text-xs">
                      {new Date(job.createdAt).toLocaleDateString()}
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
