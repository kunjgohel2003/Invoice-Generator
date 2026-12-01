import { Router } from "express";
import authRoutes from "./authRoutes.js";
import invoiceRoutes from "./invoiceRoutes.js";
import projectRoutes from "./projectRoutes.js";

const apiRouter = Router();

apiRouter.use("/users", authRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/invoices", invoiceRoutes);
apiRouter.use("/", projectRoutes);

export { authRoutes, invoiceRoutes, projectRoutes };
export default apiRouter;
