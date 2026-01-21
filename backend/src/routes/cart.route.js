import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { addToCart, getCart, removeFromCart, clearCart, updateCartItem } from "../controllers/cart.controller.js";

const router = Router();
router.use(protectRoute);


router.get('/', getCart);
router.post('/items', addToCart);
router.patch('/items/:productId', updateCartItem);
router.delete('/items/:productId', removeFromCart);
router.delete('/', clearCart);




export default router;