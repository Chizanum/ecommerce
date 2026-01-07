<<<<<<< HEAD
import {Product} from "../models/product.model.js";  
=======
import Product from "../models/product.model.js";  
>>>>>>> f2ee65d576db69c0c23e0d14760872b85ea16a62

export async function getProductById(req, res) {

    try {
        const productId = req.params.id;
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        console.error("Error fetching product by ID:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}