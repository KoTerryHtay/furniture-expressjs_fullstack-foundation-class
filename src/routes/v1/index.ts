import express from "express";

import { auth } from "../../middlewares/auth";
import { authorise } from "../../middlewares/authorise";
import adminRoutes from "./admin";
import userRoutes from "./api";
import authRoutes from "./auth";
import { maintenance } from "../../middlewares/maintenance";
// import viewRoutes from "./web/view";

const router = express.Router();

// app.use("/api/v1", healthRoutes);
// router.use("/api/v1", authRoutes);
// router.use("/api/v1/user", userRoutes);
// router.use("/api/v1/admins", auth, authorise(true, "ADMIN"), adminRoutes);

router.use("/api/v1", maintenance, authRoutes);
router.use("/api/v1/users", maintenance, userRoutes);
router.use(
  "/api/v1/admins",
  maintenance,
  auth,
  authorise(true, "ADMIN"),
  adminRoutes
);

// app.use(viewRoutes);
// app.use(errorController.notFound);

export default router;
