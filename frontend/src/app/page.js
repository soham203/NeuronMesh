"use client";

/**
 * Landing Page – Hero section with features showcase
 */

import Link from "next/link";
import { useWallet } from "@/context/WalletContext";
import { useDemo } from "@/context/DemoContext";

const features = [
  {
    icon: "🧠",
    title: "Federated Learning",
    desc: "Train models across distributed nodes without exposing raw data. Privacy-first AI training.",
  },
  {
    icon: "⛓️",
    title: "Blockchain Rewards",
    desc: "Earn AITR tokens for contributing GPU compute. Transparent, trustless reward distribution.",
  },
  {
    icon: "🌐",
    title: "Decentralized Storage",
    desc: "Models and artifacts stored on IPFS. No single point of failure, fully censorship-resistant.",
  },
  {
    icon: "⚡",
    title: "GPU Marketplace",
    desc: "Access a global network of GPU providers. Scale training across thousands of nodes.",
  },
  {
    icon: "📊",
    title: "Real-time Monitoring",
    desc: "Track training progress, loss curves, and accuracy metrics in real-time dashboards.",
  },
  {
    icon: "🔐",
    title: "Wallet Authentication",
    desc: "No passwords. Sign in with your Ethereum wallet for seamless Web3 authentication.",
  },
];

const stats = [
  { value: "10K+", label: "GPU Nodes" },
  { value: "50M+", label: "AITR Distributed" },
  { value: "2.5K+", label: "Models Trained" },
  { value: "99.9%", label: "Uptime" },
];

export default function LandingPage() {
  const { wallet, connectWallet } = useWallet();
  const { isDemoMode, enableDemo } = useDemo();

  function handleTryDemo() {
    enableDemo();
  }

  return (
    <div className="-mt-8">
      {/* ─── Hero ──────────────────────────────────────── */}
      <section className="relative py-20 sm:py-32 text-center overflow-hidden">
        {/* Decorative orbs */}
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-accent-500/5 rounded-full blur-3xl animate-pulse-slow" />

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary-500/20 bg-primary-500/5 text-primary-300 text-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse" />
            Now in Public Beta
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-tight">
            <span className="gradient-text">Decentralized</span>
            <br />
            <span className="text-white">AI Training</span>
            <br />
            <span className="gradient-text-green">Marketplace</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Train machine learning models across a global network of GPU providers.
            Earn blockchain rewards. Keep your data private with federated learning.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {wallet ? (
              <Link href="/dashboard" className="btn-primary text-lg !px-8 !py-4">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                {/* Demo button – prominent for easy access */}
                <button
                  onClick={handleTryDemo}
                  className="btn-primary text-lg !px-8 !py-4 !bg-gradient-to-r !from-amber-500 !to-orange-600 !shadow-amber-500/30 hover:!shadow-amber-500/50"
                >
                  🚀 Try Live Demo
                </button>
                <button onClick={connectWallet} className="btn-secondary text-lg !px-8 !py-4">
                  Connect Wallet
                </button>
              </>
            )}
          </div>

          {!wallet && (
            <p className="mt-4 text-sm text-gray-500">
              No MetaMask needed for demo — see the full app with simulated data
            </p>
          )}
        </div>
      </section>

      {/* ─── Stats Bar ─────────────────────────────────── */}
      <section className="glass-card p-8 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl sm:text-4xl font-bold gradient-text">
                {stat.value}
              </p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features Grid ─────────────────────────────── */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Why <span className="gradient-text">NeuralMesh</span>?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="glass-card p-6 hover:translate-y-[-2px] transition-all duration-300"
            >
              <span className="text-3xl mb-4 block">{feature.icon}</span>
              <h3 className="text-lg font-semibold text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────── */}
      <section className="glass-card p-10 mb-16">
        <h2 className="text-3xl font-bold text-center mb-10">
          How It <span className="gradient-text-green">Works</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Submit Your Model",
              desc: "Upload your ML model and training config. Lock AITR tokens as budget for GPU providers.",
            },
            {
              step: "02",
              title: "Distributed Training",
              desc: "GPU nodes train your model using federated learning. Data never leaves worker nodes.",
            },
            {
              step: "03",
              title: "Get Results",
              desc: "Download your trained model from IPFS. Workers receive proportional token rewards.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xl font-bold mb-4">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ───────────────────────────────────────── */}
      <section className="text-center py-16">
        <h2 className="text-3xl font-bold mb-4">
          Ready to <span className="gradient-text">Get Started</span>?
        </h2>
        <p className="text-gray-400 mb-8 max-w-xl mx-auto">
          Join thousands of AI developers and GPU providers on the decentralized
          training marketplace.
        </p>
        {!wallet && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={handleTryDemo} className="btn-primary text-lg !px-8 !py-4">
              🚀 Try Live Demo
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
