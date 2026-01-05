import { Router } from "express";
import { createOrder, getUserOrders } from "../controllers/order.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getAllOrders } from "../controllers/admin.controller.js";

const router = Router();

router.use(protectRoute);

router.post('/',createOrder);
router.get('/', getUserOrders);
 

export default router;