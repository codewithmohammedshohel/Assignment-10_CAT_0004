import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import { createCategory, deleteCategory, getCategories, getCategoryById, updateCategory } from "./category.controller";

const router = Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);
router.post("/", authenticate, authorize("admin"), createCategory);
router.patch("/:id", authenticate, authorize("admin"), updateCategory);
router.delete("/:id", authenticate, authorize("admin"), deleteCategory);

export default router;
