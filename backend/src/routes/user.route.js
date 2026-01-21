import { Router } from "express";
import { addAddress, deleteAddress, getAllAddresses, updateAddress, addToWishlist, deleteFromWishlist, getWishlist, trackProductView } from "../controllers/user.controllers.js";
import { protectRoute } from "../middleware/auth.middleware.js";


const router = Router();
router.use(protectRoute);

// Address management routes
router.post('/addresses', addAddress);
router.get('/addresses', getAllAddresses);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);


//wishlist management routes 
router.post('/wishlist', addToWishlist);
router.delete('/wishlist/:id', deleteFromWishlist);
router.get('/wishlist', getWishlist);
router.post('/history/:productId', trackProductView);


export default router;