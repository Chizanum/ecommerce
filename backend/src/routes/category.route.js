import { Router } from "express";
import { getAllCategories, createCategory, deleteCategory } from "../controllers/category.controller.js";
import { protectRoute, adminOnly } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getAllCategories);
router.post("/", protectRoute, adminOnly, createCategory);
router.delete("/:id", protectRoute, adminOnly, deleteCategory);

export default router;
