# NeuralMesh – Decentralized AI Training Marketplace

A full-stack Web3 platform where AI developers train machine learning models using decentralized GPU providers. Contributors earn blockchain-based token rewards via federated learning.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Layer 1 – Frontend (Next.js + Tailwind + Ethers.js)       │
│  http://localhost:3000                                      │
├─────────────────────────────────────────────────────────────┤
│  Layer 2 – Backend API (Express + Prisma + BullMQ)         │
│  http://localhost:4000                                      │
├─────────────────────────────────────────────────────────────┤
│  Layer 3 – Training Orchestrator (FastAPI + Flower FL)     │
│  http://localhost:8000 (API) + :8081 (FL Server)           │
├─────────────────────────────────────────────────────────────┤
│  Layer 4 – Worker Nodes (PyTorch + Flower Client)          │
│  Connects to FL Server on :8081                             │
├─────────────────────────────────────────────────────────────┤
│  Layer 5 – Blockchain (Solidity + Hardhat)                 │
│  http://localhost:8545                                      │
├─────────────────────────────────────────────────────────────┤
│  Storage: IPFS (:5001/:8080) │ Queue: Redis (:6379)       │
│  Database: PostgreSQL (:5432)                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- [Docker](https://docker.com) & Docker Compose
- [Node.js 20+](https://nodejs.org)
- [Python 3.11+](https://python.org)
- [MetaMask](https://metamask.io) browser extension

### Option 1: Docker Compose (Recommended)

```bash
# Clone and start all services
cd Production
cp .env.example .env
docker-compose up --build
```

Services will be available at:
| Service              | URL                          |
|----------------------|------------------------------|
| Frontend             | http://localhost:3000         |
| Backend API          | http://localhost:4000/api     |
| Training Orchestrator| http://localhost:8000         |
| IPFS Gateway         | http://localhost:8080         |
| Hardhat Node         | http://localhost:8545         |
| PostgreSQL           | localhost:5432                |
| Redis                | localhost:6379                |

### Option 2: Run Services Individually

#### 1. Blockchain

```bash
cd blockchain
npm install
npx hardhat node                                    # Terminal 1
npx hardhat run scripts/deploy.js --network localhost  # Terminal 2
```

#### 2. Backend

```bash
cd backend
npm install
cp ../.env.example .env  # Edit with deployed contract addresses
npx prisma db push
npm run dev
```

#### 3. Training Orchestrator

```bash
cd training
pip install -r requirements.txt
python orchestrator/api.py
```

#### 4. Worker Node (run multiple for FL)

```bash
cd training
python worker/client.py --server localhost:8081
```

#### 5. Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 📁 Project Structure

```
Production/
├── blockchain/          # Smart contracts (Solidity + Hardhat)
│   ├── contracts/       # RewardToken.sol, TrainingMarketplace.sol
│   ├── scripts/         # Deployment scripts
│   └── test/            # Contract tests
├── backend/             # REST API (Express + Prisma + BullMQ)
│   ├── prisma/          # Database schema
│   └── src/
│       ├── middleware/   # JWT auth
│       ├── routes/       # API endpoints
│       └── services/     # IPFS, blockchain, queue
├── training/            # AI Training (Python)
│   ├── orchestrator/    # FastAPI + Flower FL server
│   └── worker/          # Flower client + PyTorch trainer
├── frontend/            # Web3 Dashboard (Next.js + Tailwind)
│   └── src/
│       ├── app/         # Pages (dashboard, submit-job, etc.)
│       ├── components/  # Navbar, shared components
│       ├── context/     # WalletContext (MetaMask)
│       └── lib/         # API helper
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🔗 Smart Contracts

### RewardToken (ERC20)
- Symbol: `AITR`
- Max supply: 1 billion
- Owner-only minting

### TrainingMarketplace
- `registerNode()` – Register GPU node
- `createTrainingJob()` – Create job + lock tokens
- `submitContribution()` – Submit training update
- `verifyContribution()` – Verify worker output
- `distributeRewards()` – Proportional reward payout

### Testing

```bash
cd blockchain
npm install
npx hardhat test
```

---

## 🧠 Federated Learning Flow

```
1. Global model initialized (from IPFS)
2. Model sent to worker nodes
3. Workers train locally (data never leaves node)
4. Workers send weight updates (gradients)
5. Aggregator performs FedAvg
6. Updated model redistributed
7. Repeat for N rounds
8. Final model saved to IPFS
```

---

## 🌐 API Endpoints

| Method | Endpoint                    | Description               |
|--------|-----------------------------|---------------------------|
| POST   | /api/auth/login             | Wallet signature auth     |
| GET    | /api/auth/me                | Current user profile      |
| POST   | /api/jobs                   | Create training job       |
| GET    | /api/jobs                   | List all jobs             |
| GET    | /api/jobs/:id               | Job details               |
| PATCH  | /api/jobs/:id/start         | Start training            |
| POST   | /api/nodes                  | Register GPU node         |
| GET    | /api/nodes                  | List nodes                |
| POST   | /api/contributions          | Submit contribution       |
| GET    | /api/rewards                | User reward history       |
| GET    | /api/health                 | Health check              |

---

## 🔐 Security

- **Authentication**: Wallet-based (MetaMask EIP-191 signature → JWT)
- **Authorization**: JWT tokens on all protected routes
- **Smart Contracts**: ReentrancyGuard, Ownable, escrow pattern
- **Future**: Zero Knowledge Proof authentication path

---

## 🛠️ Tech Stack

| Layer          | Technology                               |
|----------------|------------------------------------------|
| Frontend       | Next.js 14, React, Tailwind, Ethers.js   |
| Backend        | Express, Prisma, PostgreSQL, BullMQ      |
| AI Training    | PyTorch, Flower FL, FastAPI              |
| Blockchain     | Solidity 0.8.20, Hardhat, OpenZeppelin   |
| Storage        | IPFS (Kubo)                              |
| Infrastructure | Docker, Docker Compose, Redis            |

---

## 📄 License

MIT License – Built for the Final Year Project.
