import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";

/**
 * Authentication middleware that verifies Bearer JWT token or fallback user header
 */
export async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (token) {
      try {
        const decoded = verifyToken(token);
        req.user = decoded;
        return next();
      } catch (jwtErr) {
        return res.status(401).json({ error: "Invalid or expired authorization token." });
      }
    }

    // Flexible fallback: if client passes user via headers or query (during migration)
    const headerUsername = req.headers["x-user-username"] || req.query.user || req.query.username;
    if (headerUsername) {
      req.user = { username: String(headerUsername).trim().toLowerCase() };
      return next();
    }

    return res.status(401).json({ error: "Access denied. Authentication token required." });
  } catch (error) {
    return res.status(500).json({ error: "Internal server authentication error" });
  }
}

/**
 * Optional authentication: attaches user if token is valid, doesn't block if missing
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      req.user = verifyToken(token);
    } catch (_) {}
  }

  if (!req.user) {
    const headerUsername = req.headers["x-user-username"] || req.query.user || req.query.username;
    if (headerUsername) {
      req.user = { username: String(headerUsername).trim().toLowerCase() };
    }
  }
  next();
}
