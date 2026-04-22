"use client";

/**
 * Training Progress Page
 * Shows LIVE animated training progress with realistic ML metrics.
 * In demo mode: simulates federated learning rounds with decreasing loss
 * and increasing accuracy, auto-advancing every few seconds.
 */

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useDemo } from "@/context/DemoContext";
import { api } from "@/lib/api";
import { DEMO_JOBS, DEMO_WALLETS, generateTrainingMetrics } from "@/lib/demo-data";

export default function TrainingProgressPage() {
  const params = useParams();
  const jobId = params.id;
  const { isDemoMode } = useDemo();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentRound, setCurrentRound] = useState(0);
  const [metrics, setMetrics] = useState({ loss: [], accuracy: [] });
  const [status, setStatus] = useState("loading");
  const [participants, setParticipants] = useState([]);
  const [logs, setLogs] = useState([]);
  const timerRef = useRef(null);
  const allMetricsRef = useRef(null);

  // ─── Load job data ─────────────────────────────────

  useEffect(() => {
    if (isDemoMode) {
      const demoJob = DEMO_JOBS.find((j) => j.id === jobId) || DEMO_JOBS[1]; // Default to IN_PROGRESS job
      setJob(demoJob);

      // Pre-generate all metrics for smooth reveal
      const generated = generateTrainingMetrics(demoJob.maxRounds);
      allMetricsRef.current = generated;

      // Set participants
      setParticipants([
        { wallet: DEMO_WALLETS.gpuProvider1, gpu: "RTX 4090", score: 0, status: "waiting" },
        { wallet: DEMO_WALLETS.gpuProvider2, gpu: "A100 80GB", score: 0, status: "waiting" },
        { wallet: DEMO_WALLETS.gpuProvider3, gpu: "RTX 3080", score: 0, status: "waiting" },
      ]);

      if (demoJob.status === "COMPLETED") {
        // Show all rounds immediately
        setMetrics(generated);
        setCurrentRound(demoJob.maxRounds);
        setStatus("completed");
        setParticipants((p) =>
          p.map((w, i) => ({ ...w, score: [92, 78, 65][i], status: "done" }))
        );
        setLogs(buildCompletedLogs(demoJob.maxRounds, generated));
      } else if (demoJob.status === "IN_PROGRESS") {
        setStatus("ready");
      } else {
        setStatus("open");
      }

      setLoading(false);
      return;
    }

    // Real API fetch
    async function fetchJob() {
      try {
        const data = await api.getJob(jobId);
        setJob(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [jobId, isDemoMode]);

  // ─── Animated training simulation ──────────────────

  function startTrainingSimulation() {
    if (!allMetricsRef.current || !job) return;

    setStatus("training");
    setCurrentRound(0);
    setMetrics({ loss: [], accuracy: [] });
    setLogs([]);
    let round = 0;
    const maxRounds = job.maxRounds;

    timerRef.current = setInterval(() => {
      round++;

      if (round > maxRounds) {
        clearInterval(timerRef.current);
        setStatus("completed");
        addLog("✅ Training complete! Final model aggregated.", "success");
        addLog("📦 Uploading trained model to IPFS...", "info");
        setTimeout(() => addLog("✅ Model saved: QmFinalModel_trained_v2", "success"), 800);
        setTimeout(() => addLog("💰 Distributing rewards to workers...", "info"), 1600);
        setTimeout(() => addLog("✅ 2500 AITR distributed to 3 workers", "success"), 2400);
        setParticipants((p) =>
          p.map((w, i) => ({ ...w, status: "done", score: [92, 78, 65][i] }))
        );
        return;
      }

      setCurrentRound(round);

      // Reveal metrics for this round
      setMetrics((prev) => ({
        loss: [...prev.loss, allMetricsRef.current.loss[round - 1]],
        accuracy: [...prev.accuracy, allMetricsRef.current.accuracy[round - 1]],
      }));

      // Update participant statuses
      setParticipants((p) =>
        p.map((w) => ({
          ...w,
          status: "training",
          score: Math.floor(Math.random() * 30 + 50),
        }))
      );

      // Add logs
      addLog(`━━━ Round ${round}/${maxRounds} ━━━`, "header");
      addLog(
        `📡 Global model distributed to ${3} workers`,
        "info"
      );

      setTimeout(() => {
        addLog(`🔄 Worker 0x742d..bD18 training... (RTX 4090)`, "worker");
        addLog(`🔄 Worker 0x8626..1199 training... (A100 80GB)`, "worker");
        addLog(`🔄 Worker 0xdD2F..97E training... (RTX 3080)`, "worker");
      }, 500);

      setTimeout(() => {
        addLog(
          `📊 FedAvg aggregation — Loss: ${allMetricsRef.current.loss[round - 1]}, Acc: ${(
            allMetricsRef.current.accuracy[round - 1] * 100
          ).toFixed(1)}%`,
          "metric"
        );
        setParticipants((p) => p.map((w) => ({ ...w, status: "aggregating" })));
      }, 1800);

      setTimeout(() => {
        setParticipants((p) => p.map((w) => ({ ...w, status: "waiting" })));
      }, 2600);
    }, 3500); // Each round takes 3.5 seconds
  }

  function addLog(message, type = "info") {
    setLogs((prev) => [
      ...prev,
      { time: new Date().toLocaleTimeString(), message, type },
    ]);
  }

  function buildCompletedLogs(rounds, met) {
    const l = [];
    for (let i = 0; i < rounds; i++) {
      l.push({ time: "", message: `━━━ Round ${i + 1}/${rounds} ━━━`, type: "header" });
      l.push({
        time: "",
        message: `📊 FedAvg — Loss: ${met.loss[i]}, Acc: ${(met.accuracy[i] * 100).toFixed(1)}%`,
        type: "metric",
      });
    }
    l.push({ time: "", message: "✅ Training complete!", type: "success" });
    return l;
  }

  // Cleanup timer
  useEffect(() => () => clearInterval(timerRef.current), []);

  // ─── Render ────────────────────────────────────────

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 rounded shimmer" />
        <div className="glass-card h-48 shimmer" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold">Job Not Found</h2>
      </div>
    );
  }

  const totalRounds = job.maxRounds;
  const progress = (currentRound / totalRounds) * 100;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Training <span className="gradient-text">Progress</span>
        </h1>
        <p className="text-gray-400 mt-1 font-mono text-sm">Job: {jobId}</p>
      </div>

      {/* ─── Status & Progress Bar ────────────────────── */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span
              className={`badge-${
                status === "completed" ? "completed" : status === "training" || status === "ready" ? "active" : "pending"
              }`}
            >
              {status === "training"
                ? "🟢 TRAINING"
                : status === "completed"
                ? "✅ COMPLETED"
                : status === "ready"
                ? "⏸ READY"
                : "⏳ OPEN"}
            </span>
            <span className="text-sm text-gray-400">
              Round {currentRound} / {totalRounds}
            </span>
          </div>

          {(status === "ready" || status === "open") && isDemoMode && (
            <button onClick={startTrainingSimulation} className="btn-primary !py-2 !px-5 text-sm animate-glow">
              ▶ Start Training
            </button>
          )}
        </div>

        {/* Progress bar */}
        <div className="w-full h-4 rounded-full bg-surface-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 via-blue-500 to-accent-500 transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <p className="text-xs text-gray-500">Round {currentRound} of {totalRounds}</p>
          <p className="text-xs text-gray-500">{Math.round(progress)}% complete</p>
        </div>
      </div>

      {/* ─── Metrics Charts ──────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Loss Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-2 text-red-300">📉 Training Loss</h3>
          <p className="text-xs text-gray-500 mb-4">Lower is better — model is learning</p>
          <div className="flex items-end gap-1.5 h-40">
            {metrics.loss.length === 0 ? (
              <p className="text-gray-500 text-sm self-center mx-auto">
                Press &quot;Start Training&quot; to begin
              </p>
            ) : (
              metrics.loss.map((val, i) => {
                const maxLoss = Math.max(...metrics.loss, 2.5);
                const height = (val / maxLoss) * 100;
                return (
                  <div
                    key={i}
                    className="flex-1 rounded-t relative group cursor-pointer"
                    style={{
                      height: `${height}%`,
                      background: `linear-gradient(to top, rgba(239,68,68,0.5), rgba(239,68,68,0.15))`,
                      transition: "height 0.8s ease-out",
                    }}
                  >
                    {/* Tooltip */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-800 px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10 z-10">
                      R{i + 1}: {val}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          {metrics.loss.length > 0 && (
            <div className="flex justify-between mt-3 text-xs">
              <span className="text-gray-500">Start: <span className="text-red-300">{metrics.loss[0]}</span></span>
              <span className="text-gray-500">Latest: <span className="text-red-300 font-semibold">{metrics.loss[metrics.loss.length - 1]}</span></span>
            </div>
          )}
        </div>

        {/* Accuracy Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-2 text-accent-400">📈 Accuracy</h3>
          <p className="text-xs text-gray-500 mb-4">Higher is better — prediction quality</p>
          <div className="flex items-end gap-1.5 h-40">
            {metrics.accuracy.length === 0 ? (
              <p className="text-gray-500 text-sm self-center mx-auto">Waiting for training data...</p>
            ) : (
              metrics.accuracy.map((val, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t relative group cursor-pointer"
                  style={{
                    height: `${val * 100}%`,
                    background: `linear-gradient(to top, rgba(16,185,129,0.5), rgba(16,185,129,0.15))`,
                    transition: "height 0.8s ease-out",
                  }}
                >
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-800 px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10 z-10">
                    R{i + 1}: {(val * 100).toFixed(1)}%
                  </div>
                </div>
              ))
            )}
          </div>
          {metrics.accuracy.length > 0 && (
            <div className="flex justify-between mt-3 text-xs">
              <span className="text-gray-500">Start: <span className="text-accent-400">{(metrics.accuracy[0] * 100).toFixed(1)}%</span></span>
              <span className="text-gray-500">Latest: <span className="text-accent-400 font-semibold">{(metrics.accuracy[metrics.accuracy.length - 1] * 100).toFixed(1)}%</span></span>
            </div>
          )}
        </div>
      </div>

      {/* ─── Participants & Job Config ────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Worker Participants */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">👥 Worker Nodes ({participants.length})</h3>
          <div className="space-y-3">
            {participants.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      p.status === "training"
                        ? "bg-amber-400 animate-pulse"
                        : p.status === "aggregating"
                        ? "bg-blue-400 animate-pulse"
                        : p.status === "done"
                        ? "bg-accent-400"
                        : "bg-gray-500"
                    }`}
                  />
                  <div>
                    <p className="font-mono text-xs text-gray-300">
                      {p.wallet.slice(0, 6)}...{p.wallet.slice(-4)}
                    </p>
                    <p className="text-xs text-gray-500">{p.gpu}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-medium ${
                      p.status === "training"
                        ? "text-amber-300"
                        : p.status === "aggregating"
                        ? "text-blue-300"
                        : p.status === "done"
                        ? "text-accent-400"
                        : "text-gray-500"
                    }`}
                  >
                    {p.status === "training" ? "⚙️ Training..." : p.status === "aggregating" ? "🔄 Aggregating" : p.status === "done" ? `✓ Score: ${p.score}` : "Waiting"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job Config */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">⚙️ Job Configuration</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between py-1 border-b border-white/5">
              <dt className="text-gray-400">Model CID</dt>
              <dd className="font-mono text-xs text-primary-300 truncate max-w-[200px]">{job.modelCID}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <dt className="text-gray-400">Config CID</dt>
              <dd className="font-mono text-xs text-primary-300 truncate max-w-[200px]">{job.configCID}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <dt className="text-gray-400">Budget</dt>
              <dd className="text-white font-medium">{job.budget} AITR</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <dt className="text-gray-400">Min Nodes</dt>
              <dd className="text-white">{job.minNodes}</dd>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <dt className="text-gray-400">Max Rounds</dt>
              <dd className="text-white">{job.maxRounds}</dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-gray-400">Developer</dt>
              <dd className="font-mono text-xs text-gray-300">{job.developer?.wallet?.slice(0, 12)}...</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* ─── Live Training Logs ──────────────────────── */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">
          📋 Training Logs
          {status === "training" && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs text-accent-400">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulse" />
              LIVE
            </span>
          )}
        </h3>
        <div className="bg-surface-950 rounded-lg p-4 max-h-72 overflow-y-auto font-mono text-xs space-y-1 border border-white/5">
          {logs.length === 0 ? (
            <p className="text-gray-600">Waiting for training to start...</p>
          ) : (
            logs.map((log, i) => (
              <div
                key={i}
                className={`py-0.5 ${
                  log.type === "header"
                    ? "text-primary-400 font-bold mt-2"
                    : log.type === "success"
                    ? "text-accent-400"
                    : log.type === "metric"
                    ? "text-amber-300"
                    : log.type === "worker"
                    ? "text-blue-300"
                    : "text-gray-400"
                }`}
              >
                {log.time && <span className="text-gray-600 mr-2">[{log.time}]</span>}
                {log.message}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
