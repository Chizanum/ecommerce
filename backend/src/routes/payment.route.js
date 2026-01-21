import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { initializePayment } from "../controllers/payment.controller.js";

const router = Router();

router.post("/initialize", protectRoute, initializePayment);
router.post("/test-initialize", initializePayment); // Temporary for testing

export default router;
