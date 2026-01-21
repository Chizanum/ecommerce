import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getAllProducts } from "../controllers/admin.controller.js";
import { getProductById } from "../controllers/product.controller.js";


const router = Router();
// Products are public
router.get("/", getAllProducts);
router.get("/featured", getAllProducts); // For now, featured is just all
router.get("/:id", getProductById);




export default router;