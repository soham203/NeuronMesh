/**
 * Contributions Routes
 * POST /api/contributions          – submit a training contribution
 * GET  /api/contributions/job/:id  – get contributions for a job
 */
const express = require("express");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/contributions – Submit a training contribution
 */
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { jobId, updateCID, computeScore } = req.body;

        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
        });
        if (!user) return res.status(404).json({ error: "User not found" });

        // Verify job is in progress
        const job = await req.prisma.trainingJob.findUnique({
            where: { id: jobId },
        });
        if (!job || job.status !== "IN_PROGRESS") {
            return res.status(400).json({ error: "Job not in progress" });
        }

        const contribution = await req.prisma.contribution.create({
            data: {
                updateCID,
                computeScore: parseInt(computeScore) || 0,
                jobId,
                userId: user.id,
            },
        });

        res.status(201).json(contribution);
    } catch (err) {
        console.error("Submit contribution error:", err);
        res.status(500).json({ error: "Failed to submit contribution" });
    }
});

/**
 * GET /api/contributions/job/:id – Get all contributions for a job
 */
router.get("/job/:id", async (req, res) => {
    try {
        const contributions = await req.prisma.contribution.findMany({
            where: { jobId: req.params.id },
            include: {
                user: { select: { wallet: true, reputation: true } },
            },
            orderBy: { submittedAt: "desc" },
        });

        res.json(contributions);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch contributions" });
    }
});

module.exports = router;
