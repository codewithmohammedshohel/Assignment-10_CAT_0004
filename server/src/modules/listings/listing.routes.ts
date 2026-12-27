import { Router } from "express";
import { authenticate, authorize, requireApprovedSeller } from "../../middleware/auth";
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

router.get("/", getListings);
router.get("/mine", authenticate, requireApprovedSeller, getMyListings);
router.get("/:id", getListingById);
router.post("/", authenticate, requireApprovedSeller, createListing);
router.patch("/:id", authenticate, updateListing); // owner/admin check inside
router.delete("/:id", authenticate, deleteListing);
router.patch("/:id/admin", authenticate, authorize("admin"), adminUpdateListingStatus);

export default router;
