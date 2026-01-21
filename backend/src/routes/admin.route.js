import { Router } from "express";
import { createProduct, getAllProducts, updateProduct, getAllOrders, updateOrderStatus, getAllCustomers, getCustomerById, getDashboardStats, deleteProduct, updateUserRole } from "../controllers/admin.controller.js";
import { adminOnly, protectRoute } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";



const router = Router();

router.use(protectRoute, adminOnly);

router.post('/products', upload.array('images', 3), createProduct);
router.get('/products', getAllProducts);
router.put('/products/:id', upload.array('images', 3), updateProduct);
router.delete('/products/:id', deleteProduct);


router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerById);
router.get('/stats', getDashboardStats);



router.put('/users/:id/role', updateUserRole);


export default router;