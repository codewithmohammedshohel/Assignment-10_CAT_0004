import { Router } from "express";
import { authenticate, authorize, requireApprovedSeller } from "../../middleware/auth";
import { adminStats, sellerStats, userStats } from "./stats.controller";

const router = Router();

router.get("/admin", authenticate, authorize("admin"), adminStats);
router.get("/seller", authenticate, requireApprovedSeller, sellerStats);
router.get("/user", authenticate, userStats);

export default router;
