import express from "express";
import { check } from "../../middlewares/checks";
import { healthCheck } from "../../controllers/healthController";

const router = express.Router();

router.get("/health", check, healthCheck);

export default router;
