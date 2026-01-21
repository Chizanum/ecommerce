
import { Product } from "../models/product.model.js";


export async function getProductById(req, res) {

    try {
        const productId = req.params.id;
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const mappedProduct = {
            ...product.toObject(),
            id: product._id.toString(),
            imageUrl: product.imageUrl[0] || '',
            images: product.imageUrl,
            categoryId: product.category
        };

        res.status(200).json({ data: mappedProduct });
    } catch (error) {
        console.error("Error fetching product by ID:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}