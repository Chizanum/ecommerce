import { Router } from "express";
import { getHeroConfig, updateHeroConfig, getPromoConfig, updatePromoConfig } from "../controllers/config.controller.js";
import { protectRoute, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/hero", getHeroConfig);
router.put("/hero", protectRoute, adminOnly, updateHeroConfig);

router.get("/promo", getPromoConfig);
router.put("/promo", protectRoute, adminOnly, updatePromoConfig);

export default router;
