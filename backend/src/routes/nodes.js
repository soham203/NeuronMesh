/**
 * Worker Nodes Routes
 * POST /api/nodes      – register a GPU node
 * GET  /api/nodes      – list all nodes
 * PATCH /api/nodes/status – update node status
 */
const express = require("express");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/nodes – Register a new GPU worker node
 */
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { gpuModel, vram, cudaCores } = req.body;

        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
        });
        if (!user) return res.status(404).json({ error: "User not found" });

        // Check if already registered
        const existing = await req.prisma.workerNode.findUnique({
            where: { userId: user.id },
        });
        if (existing) {
            return res.status(400).json({ error: "Node already registered" });
        }

        // Update user role to GPU_PROVIDER
        await req.prisma.user.update({
            where: { id: user.id },
            data: { role: "GPU_PROVIDER" },
        });

        const node = await req.prisma.workerNode.create({
            data: {
                gpuModel,
                vram,
                cudaCores: cudaCores ? parseInt(cudaCores) : null,
                userId: user.id,
            },
        });

        res.status(201).json(node);
    } catch (err) {
        console.error("Register node error:", err);
        res.status(500).json({ error: "Failed to register node" });
    }
});

/**
 * GET /api/nodes – List all GPU nodes
 */
router.get("/", async (req, res) => {
    try {
        const { status } = req.query;
        const where = {};
        if (status) where.status = status;

        const nodes = await req.prisma.workerNode.findMany({
            where,
            include: {
                user: { select: { wallet: true, reputation: true } },
            },
            orderBy: { registeredAt: "desc" },
        });

        res.json(nodes);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch nodes" });
    }
});

/**
 * PATCH /api/nodes/status – Update node availability
 */
router.patch("/status", authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ["ACTIVE", "INACTIVE", "TRAINING"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: "Invalid status" });
        }

        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
        });

        const node = await req.prisma.workerNode.update({
            where: { userId: user.id },
            data: { status },
        });

        res.json(node);
    } catch (err) {
        res.status(500).json({ error: "Failed to update status" });
    }
});

module.exports = router;
