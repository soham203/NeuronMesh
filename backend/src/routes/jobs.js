/**
 * Training Jobs Routes
 * POST   /api/jobs          – create a training job
 * GET    /api/jobs          – list all jobs
 * GET    /api/jobs/:id      – get job details
 * PATCH  /api/jobs/:id/start – start a job (trigger orchestrator)
 */
const express = require("express");
const { authMiddleware } = require("../middleware/auth");
const { addTrainingJob } = require("../services/queue");

const router = express.Router();

/**
 * POST /api/jobs – Create a new training job
 */
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { modelCID, configCID, budget, minNodes, maxRounds, chainJobId } = req.body;

        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
        });
        if (!user) return res.status(404).json({ error: "User not found" });

        const job = await req.prisma.trainingJob.create({
            data: {
                modelCID,
                configCID,
                budget: parseFloat(budget),
                minNodes: parseInt(minNodes) || 2,
                maxRounds: parseInt(maxRounds) || 5,
                chainJobId: chainJobId ? parseInt(chainJobId) : null,
                developerId: user.id,
            },
        });

        res.status(201).json(job);
    } catch (err) {
        console.error("Create job error:", err);
        res.status(500).json({ error: "Failed to create job" });
    }
});

/**
 * GET /api/jobs – List training jobs (with filters)
 */
router.get("/", async (req, res) => {
    try {
        const { status, developer } = req.query;
        const where = {};
        if (status) where.status = status;
        if (developer) where.developer = { wallet: developer.toLowerCase() };

        const jobs = await req.prisma.trainingJob.findMany({
            where,
            include: {
                developer: { select: { wallet: true, reputation: true } },
                _count: { select: { contributions: true } },
            },
            orderBy: { createdAt: "desc" },
        });

        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch jobs" });
    }
});

/**
 * GET /api/jobs/:id – Get job details
 */
router.get("/:id", async (req, res) => {
    try {
        const job = await req.prisma.trainingJob.findUnique({
            where: { id: req.params.id },
            include: {
                developer: { select: { wallet: true, reputation: true } },
                contributions: {
                    include: { user: { select: { wallet: true } } },
                    orderBy: { submittedAt: "desc" },
                },
            },
        });

        if (!job) return res.status(404).json({ error: "Job not found" });
        res.json(job);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch job" });
    }
});

/**
 * PATCH /api/jobs/:id/start – Start training (enqueue to orchestrator)
 */
router.patch("/:id/start", authMiddleware, async (req, res) => {
    try {
        const job = await req.prisma.trainingJob.findUnique({
            where: { id: req.params.id },
            include: { developer: true },
        });

        if (!job) return res.status(404).json({ error: "Job not found" });
        if (job.developer.wallet !== req.wallet) {
            return res.status(403).json({ error: "Not your job" });
        }
        if (job.status !== "OPEN") {
            return res.status(400).json({ error: "Job not in OPEN status" });
        }

        // Update status
        const updatedJob = await req.prisma.trainingJob.update({
            where: { id: req.params.id },
            data: { status: "IN_PROGRESS" },
        });

        // Enqueue training task
        await addTrainingJob({
            jobId: job.id,
            modelCID: job.modelCID,
            configCID: job.configCID,
            maxRounds: job.maxRounds,
            minNodes: job.minNodes,
        });

        res.json(updatedJob);
    } catch (err) {
        console.error("Start job error:", err);
        res.status(500).json({ error: "Failed to start job" });
    }
});

module.exports = router;
