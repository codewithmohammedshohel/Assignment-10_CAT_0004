import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import { adminGetOrders, createOrder, getMyOrders, getOrderById, updateOrderStatus } from "./order.controller";

const router = Router();

router.post("/", authenticate, createOrder);
router.get("/mine", authenticate, getMyOrders);
router.get("/admin/all", authenticate, authorize("admin"), adminGetOrders);
router.get("/:id", authenticate, getOrderById);
router.patch("/:id/status", authenticate, updateOrderStatus);

export default router;
