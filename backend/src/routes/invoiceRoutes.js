import { Router } from "express";
import {
  getInvoices,
  createInvoice,
  updateInvoice,
  deleteInvoice,
} from "../controllers/invoiceController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

// Routes support optional JWT authentication or query fallback
router.get("/", optionalAuth, getInvoices);
router.post("/", optionalAuth, createInvoice);
router.put("/:id", optionalAuth, updateInvoice);
router.put("/", optionalAuth, updateInvoice);
router.delete("/:id", optionalAuth, deleteInvoice);

export default router;
