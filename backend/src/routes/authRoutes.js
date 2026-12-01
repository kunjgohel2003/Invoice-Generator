import { Router } from "express";
import {
  register,
  login,
  getHint,
  resetPassword,
  updateUsername,
  deleteAccount,
} from "../controllers/authController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

// Public auth routes
router.post("/register", register);
router.post("/login", login);
router.get("/hint", getHint);
router.post("/reset-password", resetPassword);

// Profile & Account management
router.post("/profile", optionalAuth, updateUsername);
router.put("/profile", optionalAuth, updateUsername);
router.delete("/account", optionalAuth, deleteAccount);
router.delete("/", optionalAuth, deleteAccount);

export default router;
