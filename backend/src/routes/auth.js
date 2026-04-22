/**
 * Auth Routes – Wallet-based authentication
 * POST /api/auth/login  – verify wallet signature → JWT
 * GET  /api/auth/me     – get current user
 */
const express = require("express");
const { ethers } = require("ethers");
const { generateToken, authMiddleware } = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/auth/login
 * Body: { wallet, signature, message }
 * Verifies an EIP-191 signed message to authenticate the wallet.
 */
router.post("/login", async (req, res) => {
    try {
        const { wallet, signature, message } = req.body;

        if (!wallet || !signature || !message) {
            return res.status(400).json({ error: "wallet, signature, and message are required" });
        }

        // Recover signer address from signature
        const recoveredAddress = ethers.verifyMessage(message, signature);

        if (recoveredAddress.toLowerCase() !== wallet.toLowerCase()) {
            return res.status(401).json({ error: "Signature verification failed" });
        }

        // Find or create user
        let user = await req.prisma.user.findUnique({
            where: { wallet: wallet.toLowerCase() },
        });

        if (!user) {
            user = await req.prisma.user.create({
                data: { wallet: wallet.toLowerCase() },
            });
        }

        const token = generateToken(wallet);
        res.json({ token, user });
    } catch (err) {
        console.error("Auth error:", err);
        res.status(500).json({ error: "Authentication failed" });
    }
});

/**
 * GET /api/auth/me
 * Returns the current authenticated user's profile.
 */
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await req.prisma.user.findUnique({
            where: { wallet: req.wallet },
            include: {
                workerNode: true,
                _count: { select: { trainingJobs: true, contributions: true, rewards: true } },
            },
        });

        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

/**
 * PATCH /api/auth/role
 * Update user role (e.g., DEVELOPER → GPU_PROVIDER)
 */
router.patch("/role", authMiddleware, async (req, res) => {
    try {
        const { role } = req.body;
        const validRoles = ["DEVELOPER", "GPU_PROVIDER", "DATA_CONTRIBUTOR"];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ error: "Invalid role" });
        }

        const user = await req.prisma.user.update({
            where: { wallet: req.wallet },
            data: { role },
        });

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: "Failed to update role" });
    }
});

module.exports = router;
