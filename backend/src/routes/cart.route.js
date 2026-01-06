import { Router } from "express";
import { protectRoute } from "../middleware/auth.middleware.js ";
import { addToCart, getCart, removeFromCart, clearCart, updateCartItem } from "../controllers/cart.controller.js"; 

const router = Router();
router.use(protectRoute);


router.post('/', addToCart);
router.get('/', getCart);
router.delete('/:Id', removeFromCart);
router.delete('/', clearCart);
router.put('/:Id', updateCartItem);




export default router;