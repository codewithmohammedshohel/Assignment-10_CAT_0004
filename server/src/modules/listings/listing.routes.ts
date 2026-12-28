import { Router } from "express";
import { authenticate, authorize, optionalAuth, requireApprovedSeller } from "../../middleware/auth";
import {
  adminUpdateListingStatus,
  createListing,
  deleteListing,
  getListingById,
  getListings,
  getMyListings,
  updateListing,
} from "./listing.controller";

const router = Router();

router.get("/", optionalAuth, getListings);
router.get("/mine", authenticate, requireApprovedSeller, getMyListings);
router.get("/:id", optionalAuth, getListingById);
router.post("/", authenticate, requireApprovedSeller, createListing);
router.patch("/:id", authenticate, updateListing); // owner/admin check inside
router.delete("/:id", authenticate, deleteListing);
router.patch("/:id/admin", authenticate, authorize("admin"), adminUpdateListingStatus);

export default router;
