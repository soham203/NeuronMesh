/**
 * Rewards Routes
 * GET  /api/rewards      – get reward history for current user
 * GET  /api/rewards/stats – aggregate reward statistics
 */
const express = require("express");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * GET /api/rewards – User's reward history
 */
router.get("/", authMiddleware, async (req, res) => {
    try {
        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
        });
        if (!user) return res.status(404).json({ error: "User not found" });

        const rewards = await req.prisma.reward.findMany({
            where: { userId: user.id },
            orderBy: { claimedAt: "desc" },
        });

        const total = rewards.reduce((sum, r) => sum + r.amount, 0);
        res.json({ rewards, total });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch rewards" });
    }
});

/**
 * GET /api/rewards/stats – Platform-wide reward statistics
 */
router.get("/stats", async (req, res) => {
    try {
        const totalRewards = await req.prisma.reward.aggregate({
            _sum: { amount: true },
            _count: true,
        });

        const topEarners = await req.prisma.reward.groupBy({
            by: ["userId"],
            _sum: { amount: true },
            orderBy: { _sum: { amount: "desc" } },
            take: 10,
        });

        res.json({
            totalDistributed: totalRewards._sum.amount || 0,
            totalPayouts: totalRewards._count,
            topEarners,
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch stats" });
    }
});

module.exports = router;
