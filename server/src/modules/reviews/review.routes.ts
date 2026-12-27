import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import { adminDeleteReview, adminGetReviews, createReview, getMyReviews, getSellerReviews } from "./review.controller";

const router = Router();

router.post("/", authenticate, createReview);
router.get("/mine", authenticate, getMyReviews);
router.get("/seller/:sellerId", getSellerReviews);
router.get("/admin/all", authenticate, authorize("admin"), adminGetReviews);
router.delete("/:id", authenticate, authorize("admin"), adminDeleteReview);

export default router;
