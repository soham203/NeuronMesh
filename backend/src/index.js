/**
 * Backend API – Entry Point
 * Decentralized AI Training Marketplace
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const { initQueue } = require("./services/queue");

// ─── Init ───────────────────────────────────────────────

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

// ─── Middleware ─────────────────────────────────────────

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Attach prisma to request
app.use((req, _res, next) => {
    req.prisma = prisma;
    next();
});

// ─── Routes ─────────────────────────────────────────────

app.use("/api/auth", require("./routes/auth"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/nodes", require("./routes/nodes"));
app.use("/api/contributions", require("./routes/contributions"));
app.use("/api/rewards", require("./routes/rewards"));

// Health check
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Start ──────────────────────────────────────────────

async function start() {
    try {
        await prisma.$connect();
        console.log("✓ Database connected");

        await initQueue();
        console.log("✓ Job queue initialized");

        app.listen(PORT, () => {
            console.log(`✓ API server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
}

start();

module.exports = app;
