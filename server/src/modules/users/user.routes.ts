import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import {
  adminGetUserById,
  adminGetUsers,
  adminUpdateUserStatus,
  getMyProfile,
  getWishlist,
  toggleWishlist,
  updateMyProfile,
} from "./user.controller";

const router = Router();

router.get("/me/profile", authenticate, getMyProfile);
router.patch("/me/profile", authenticate, updateMyProfile);
router.get("/me/wishlist", authenticate, getWishlist);
router.post("/me/wishlist/:listingId", authenticate, toggleWishlist);

// admin
router.get("/", authenticate, authorize("admin"), adminGetUsers);
router.get("/:id", authenticate, authorize("admin"), adminGetUserById);
router.patch("/:id/status", authenticate, authorize("admin"), adminUpdateUserStatus);

export default router;
