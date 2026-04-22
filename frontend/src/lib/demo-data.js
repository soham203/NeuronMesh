"use client";

/**
 * Demo Data – Realistic mock data for all entities
 * Used when demo mode is enabled to showcase the full app without backend.
 */

// ─── Demo Wallets ───────────────────────────────────────

export const DEMO_WALLETS = {
  developer: "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18",
  gpuProvider1: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
  gpuProvider2: "0xdD2FD4581271e230360230F9337D5c0430Bf44C0",
  gpuProvider3: "0xbDA5747bFD65F08deb54cb465eB87D40e51B197E",
};

// ─── Demo Training Jobs ─────────────────────────────────

export const DEMO_JOBS = [
  {
    id: "job_001_image_classifier",
    modelCID: "QmX7b3eE8tRfKvNhw5aCMpVxQkjL4ksFr9nPqDvHzVcW3m",
    configCID: "QmPqR5sT9uVwXyZ1a2B3cD4eF5gH6iJ7kL8mN9oP0qR1s",
    resultCID: "QmFinalModel_ImageClassifier_v2_trained_98acc",
    status: "COMPLETED",
    budget: 2500,
    minNodes: 3,
    maxRounds: 10,
    chainJobId: 1,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    developerId: "dev_001",
    developer: { wallet: DEMO_WALLETS.developer, reputation: 85 },
    contributions: [
      { id: "c1", user: { wallet: DEMO_WALLETS.gpuProvider1 }, computeScore: 92, verified: true, updateCID: "QmUpdate1", submittedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "c2", user: { wallet: DEMO_WALLETS.gpuProvider2 }, computeScore: 78, verified: true, updateCID: "QmUpdate2", submittedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "c3", user: { wallet: DEMO_WALLETS.gpuProvider3 }, computeScore: 65, verified: true, updateCID: "QmUpdate3", submittedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    ],
    _count: { contributions: 3 },
  },
  {
    id: "job_002_sentiment_analysis",
    modelCID: "QmY8c4fF9uSkwOhx6bDNpRyQlM5lTgU0nQeEvI0wXdX4n",
    configCID: "QmConfig_SentimentBERT_lr001_batch32_epochs5",
    resultCID: null,
    status: "IN_PROGRESS",
    budget: 1800,
    minNodes: 2,
    maxRounds: 8,
    chainJobId: 2,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    developerId: "dev_001",
    developer: { wallet: DEMO_WALLETS.developer, reputation: 85 },
    contributions: [
      { id: "c4", user: { wallet: DEMO_WALLETS.gpuProvider1 }, computeScore: 45, verified: true, updateCID: "QmUpdate4", submittedAt: new Date(Date.now() - 3600000).toISOString() },
      { id: "c5", user: { wallet: DEMO_WALLETS.gpuProvider2 }, computeScore: 38, verified: false, updateCID: "QmUpdate5", submittedAt: new Date(Date.now() - 1800000).toISOString() },
    ],
    _count: { contributions: 2 },
  },
  {
    id: "job_003_object_detection",
    modelCID: "QmZ9d5gG0vTlxPhz7cEOrSzNm6mUhV1oRfFwJ1xYeY5o",
    configCID: "QmConfig_YOLOv8_custom_dataset_50epochs",
    resultCID: null,
    status: "OPEN",
    budget: 5000,
    minNodes: 4,
    maxRounds: 15,
    chainJobId: 3,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    developerId: "dev_001",
    developer: { wallet: DEMO_WALLETS.developer, reputation: 85 },
    contributions: [],
    _count: { contributions: 0 },
  },
  {
    id: "job_004_text_generation",
    modelCID: "QmTextGenModel_GPT2_finetuned_custom",
    configCID: "QmConfig_GPT2_lr0001_warmup500",
    resultCID: "QmFinalModel_TextGen_v1_perplexity_22",
    status: "COMPLETED",
    budget: 3200,
    minNodes: 2,
    maxRounds: 12,
    chainJobId: 4,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    developerId: "dev_001",
    developer: { wallet: DEMO_WALLETS.developer, reputation: 85 },
    contributions: [
      { id: "c6", user: { wallet: DEMO_WALLETS.gpuProvider1 }, computeScore: 100, verified: true, updateCID: "QmUpdate6", submittedAt: new Date(Date.now() - 86400000 * 6).toISOString() },
      { id: "c7", user: { wallet: DEMO_WALLETS.gpuProvider3 }, computeScore: 88, verified: true, updateCID: "QmUpdate7", submittedAt: new Date(Date.now() - 86400000 * 6).toISOString() },
    ],
    _count: { contributions: 2 },
  },
];

// ─── Demo GPU Nodes ─────────────────────────────────────

export const DEMO_NODES = [
  {
    id: "node_001",
    gpuModel: "NVIDIA RTX 4090",
    vram: "24 GB",
    cudaCores: 16384,
    status: "ACTIVE",
    registeredAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    user: { wallet: DEMO_WALLETS.gpuProvider1, reputation: 92 },
  },
  {
    id: "node_002",
    gpuModel: "NVIDIA A100 80GB",
    vram: "80 GB",
    cudaCores: 6912,
    status: "TRAINING",
    registeredAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    user: { wallet: DEMO_WALLETS.gpuProvider2, reputation: 78 },
  },
  {
    id: "node_003",
    gpuModel: "NVIDIA RTX 3080",
    vram: "10 GB",
    cudaCores: 8704,
    status: "ACTIVE",
    registeredAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    user: { wallet: DEMO_WALLETS.gpuProvider3, reputation: 65 },
  },
  {
    id: "node_004",
    gpuModel: "NVIDIA H100",
    vram: "80 GB",
    cudaCores: 14592,
    status: "ACTIVE",
    registeredAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    user: { wallet: "0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B", reputation: 88 },
  },
  {
    id: "node_005",
    gpuModel: "NVIDIA RTX 4080",
    vram: "16 GB",
    cudaCores: 9728,
    status: "INACTIVE",
    registeredAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    user: { wallet: "0x1234567890abcdef1234567890abcdef12345678", reputation: 42 },
  },
];

// ─── Demo Rewards ───────────────────────────────────────

export const DEMO_REWARDS = {
  rewards: [
    { id: "r1", amount: 978.72, txHash: "0xa1b2c3d4e5f6789012345678abcdef0123456789abcdef0123456789abcdef01", claimedAt: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: "r2", amount: 1702.35, txHash: "0xb2c3d4e5f6789012345678abcdef0123456789abcdef0123456789abcdef0123", claimedAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: "r3", amount: 425.00, txHash: "0xc3d4e5f6789012345678abcdef0123456789abcdef0123456789abcdef012345", claimedAt: new Date(Date.now() - 86400000 * 12).toISOString() },
    { id: "r4", amount: 856.50, txHash: "0xd4e5f6789012345678abcdef0123456789abcdef0123456789abcdef01234567", claimedAt: new Date(Date.now() - 86400000 * 18).toISOString() },
    { id: "r5", amount: 310.80, txHash: null, claimedAt: new Date(Date.now() - 86400000 * 25).toISOString() },
  ],
  total: 4273.37,
};

export const DEMO_REWARD_STATS = {
  totalDistributed: 152847.50,
  totalPayouts: 342,
  topEarners: [],
};

// ─── Demo Training Metrics (Realistic ML curves) ───────

export function generateTrainingMetrics(maxRounds) {
  const loss = [];
  const accuracy = [];

  for (let i = 1; i <= maxRounds; i++) {
    // Realistic exponential decay for loss
    const baseLoss = 2.3 * Math.exp(-0.35 * i) + 0.08;
    loss.push(+(baseLoss + (Math.random() * 0.08 - 0.04)).toFixed(4));

    // Realistic logarithmic growth for accuracy
    const baseAcc = 1 - Math.exp(-0.4 * i) * 0.75;
    accuracy.push(+(Math.min(0.98, baseAcc + (Math.random() * 0.03 - 0.015))).toFixed(4));
  }

  return { loss, accuracy };
}

// ─── Demo User Profile ──────────────────────────────────

export const DEMO_USER = {
  id: "demo_user_001",
  wallet: DEMO_WALLETS.developer,
  role: "DEVELOPER",
  reputation: 85,
  createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
  workerNode: null,
  _count: { trainingJobs: 4, contributions: 0, rewards: 5 },
};
