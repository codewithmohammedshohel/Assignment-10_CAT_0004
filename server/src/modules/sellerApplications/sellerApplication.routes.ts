import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import {
  adminGetSellerApplications,
  adminReviewSellerApplication,
  createSellerApplication,
  getMySellerApplication,
} from "./sellerApplication.controller";

const router = Router();

router.post("/", authenticate, createSellerApplication);
router.get("/mine", authenticate, getMySellerApplication);
router.get("/", authenticate, authorize("admin"), adminGetSellerApplications);
router.patch("/:id/review", authenticate, authorize("admin"), adminReviewSellerApplication);

export default router;
