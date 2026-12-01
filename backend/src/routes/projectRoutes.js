import { Router } from "express";
import {
  getProjects,
  createProject,
  getTasks,
  createTask,
  getDashboardMetrics,
} from "../controllers/projectController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

// Projects
router.get("/projects", optionalAuth, getProjects);
router.post("/projects", optionalAuth, createProject);

// Tasks
router.get("/tasks", optionalAuth, getTasks);
router.post("/tasks", optionalAuth, createTask);

// Dashboard counts
router.get("/dashboard/metrics", optionalAuth, getDashboardMetrics);

export default router;
