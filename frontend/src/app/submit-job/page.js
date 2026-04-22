"use client";

/**
 * Submit Training Job Page
 * Form with demo mode support — shows success animation and redirects.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";
import { api } from "@/lib/api";

export default function SubmitJobPage() {
  const router = useRouter();
  const { wallet } = useWallet();
  const { isDemoMode } = useDemo();

  const [form, setForm] = useState({
    modelCID: isDemoMode ? "QmNewModel_ResNet50_ImageNet_pretrained" : "",
    configCID: isDemoMode ? "QmConfig_lr001_batch64_epochs20_adamw" : "",
    budget: "1500",
    minNodes: "3",
    maxRounds: "8",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!wallet) {
      setError("Please connect your wallet first.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (isDemoMode) {
        // Simulate submission
        await new Promise((r) => setTimeout(r, 1500));
        setSuccess(true);
        setTimeout(() => router.push("/training/job_002_sentiment_analysis"), 1500);
        return;
      }

      const job = await api.createJob(form);
      setSuccess(true);
      setTimeout(() => router.push(`/training/${job.id}`), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!wallet) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
        <p className="text-gray-400">You need to connect your wallet to submit a training job.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Submit <span className="gradient-text">Training Job</span>
        </h1>
        <p className="text-gray-400 mt-1">
          Configure your distributed training job and lock reward tokens.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        {/* Model CID */}
        <div>
          <label className="input-label">Model IPFS CID</label>
          <input
            type="text"
            name="modelCID"
            value={form.modelCID}
            onChange={handleChange}
            placeholder="QmYourModelCID..."
            className="input-field font-mono text-sm"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Upload your model to IPFS and paste the CID here.
          </p>
        </div>

        {/* Config CID */}
        <div>
          <label className="input-label">Training Config CID</label>
          <input
            type="text"
            name="configCID"
            value={form.configCID}
            onChange={handleChange}
            placeholder="QmYourConfigCID..."
            className="input-field font-mono text-sm"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            JSON config with hyperparameters (learning rate, batch size, etc.).
          </p>
        </div>

        {/* Budget + Min Nodes + Max Rounds */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="input-label">Budget (AITR)</label>
            <input
              type="number"
              name="budget"
              value={form.budget}
              onChange={handleChange}
              min="1"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Min Nodes</label>
            <input
              type="number"
              name="minNodes"
              value={form.minNodes}
              onChange={handleChange}
              min="1"
              max="100"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="input-label">Max Rounds</label>
            <input
              type="number"
              name="maxRounds"
              value={form.maxRounds}
              onChange={handleChange}
              min="1"
              max="100"
              className="input-field"
              required
            />
          </div>
        </div>

        {/* Info Card */}
        <div className="rounded-lg bg-primary-500/5 border border-primary-500/10 p-4">
          <div className="flex items-start gap-3">
            <span className="text-primary-400 text-lg">ℹ️</span>
            <div className="text-sm text-gray-400">
              <p className="font-medium text-gray-300 mb-1">How it works</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Your budget tokens are locked in the smart contract</li>
                <li>GPU workers train your model via federated learning</li>
                <li>Rewards are distributed proportionally after verification</li>
                <li>Your trained model is saved to IPFS</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Error / Success */}
        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-lg bg-accent-500/10 border border-accent-500/20 p-4 text-center">
            <span className="text-3xl block mb-2">✅</span>
            <p className="text-accent-400 font-semibold">Training job created successfully!</p>
            <p className="text-sm text-gray-400 mt-1">Redirecting to training progress...</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || success}
          className="btn-primary w-full !py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Locking tokens & submitting...
            </span>
          ) : success ? (
            "✓ Job Created"
          ) : (
            "Lock Tokens & Start Training"
          )}
        </button>
      </form>
    </div>
  );
}
