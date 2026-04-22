/**
 * JWT Authentication Middleware
 * Verifies wallet-signed JWT tokens for API access.
 */
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

/**
 * Generate a JWT for a wallet address
 */
function generateToken(wallet) {
    return jwt.sign({ wallet: wallet.toLowerCase() }, JWT_SECRET, {
        expiresIn: "24h",
    });
}

/**
 * Express middleware – verifies JWT from Authorization header
 */
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or invalid token" });
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.wallet = decoded.wallet;
        next();
    } catch {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

module.exports = { generateToken, authMiddleware, JWT_SECRET };
