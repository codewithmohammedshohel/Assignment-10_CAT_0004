import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth";
import { adminGetPayments, confirmPayment, createPaymentIntent, getMyPayments, getPaymentConfig } from "./payment.controller";

const router = Router();

router.get("/config", getPaymentConfig);
router.post("/create-intent", authenticate, createPaymentIntent);
router.post("/confirm", authenticate, confirmPayment);
router.get("/mine", authenticate, getMyPayments);
router.get("/admin/all", authenticate, authorize("admin"), adminGetPayments);

export default router;
