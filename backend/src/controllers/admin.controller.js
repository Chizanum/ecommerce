import cloudinary from '../config/cloudinary.js';
import { Product } from '../models/product.model.js';
import { Order } from '../models/order.model.js';
import { User } from '../models/user.model.js';
import fs from 'fs/promises';
import mongoose from 'mongoose';


export async function createProduct(req, res) {
    try {
        const { name, description, price, stock, category } = req.body;

        // Basic validation
        if (!name || !description || !price || !stock || !category) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        // image files are available in req.files
        const imageFiles = req.files;
        if (!imageFiles || imageFiles.length === 0) {
            return res.status(400).json({ message: 'At least one product image is required.' });
        }

        if (imageFiles.length > 3) {
            return res.status(400).json({ message: 'A maximum of 3 images are allowed.' });
        }

        const uploadPromises = imageFiles.map(file => {
            return cloudinary.uploader.upload(file.path, { folder: 'products' });
        });

        const uploadResults = await Promise.all(uploadPromises);
        const imageUrls = uploadResults.map(result => result.secure_url);

        // Clean up temp files
        await Promise.all(imageFiles.map(file => fs.unlink(file.path).catch(() => { })));

        // You can now save the product details along with imageUrls to your database 

        const newProduct = await Product.create({
            name,
            description,
            price: parseFloat(price),
            stock: parseInt(stock),
            category,
            imageUrl: imageUrls
        });


        return res.status(201).json({ message: 'Product created successfully.', product: newProduct });


    } catch (error) {
        console.error('Error creating product:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function getAllProducts(_, res) {
    try {
        const products = await Product.find().sort({ createdAt: -1 });// Fetch all products, newest first
        return res.status(200).json({ products });
    } catch (error) {
        console.error('Error fetching products:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function updateProduct(req, res) {
    try {
        const { id } = req.params;
        const { name, description, price, stock, category } = req.body;

        // Find the product by ID
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }



        const updates = {
            ...(name && { name }),
            ...(description && { description }),
            ...(price && { price: parseFloat(price) }),
            ...(stock !== undefined && { stock: parseInt(stock) }),
            ...(category && { category }),
        };

        // Handle new image uploads if any
        if (req.files && req.files.length > 0) {
            if (req.files.length > 3) {
                return res.status(400).json({ message: 'A maximum of 3 images are allowed.' });
            }

            const uploadPromises = req.files.map(file => {
                return cloudinary.uploader.upload(file.path, { folder: 'products' });
            });

            const uploadResults = await Promise.all(uploadPromises);
            const imageUrls = uploadResults.map(result => result.secure_url);
            updates.imageUrl = imageUrls;
        }

        if (!Object.keys(updates).length) {
            throw new Error("No valid fields to update");
        }

        await Product.updateOne({ _id: id }, updates);

        const updatedProduct = await Product.findById(id);
        return res.status(200).json({ message: 'Product updated successfully.', product: updatedProduct });

    } catch (error) {
        console.error('Error updating product:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function deleteProduct(req, res) {
    try {
        const productId = req.params.id;
        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "Invalid product ID" });
        }
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // Check if product is referenced in any orders
        const ordersWithProduct = await Order.countDocuments({
            'items.productId': productId
        });
        if (ordersWithProduct > 0) {
            return res.status(400).json({
                message: "Cannot delete product that is referenced in existing orders"
            });
        }

        // Clean up Cloudinary images before deleting the product
        if (product.imageUrl && product.imageUrl.length > 0) {
            const deletePromises = product.imageUrl.map(imageUrl => {
                // Extract public_id from Cloudinary URL using regex
                // Matches: /upload/v{version}/{folder}/{public_id}.{ext} or /upload/{folder}/{public_id}.{ext}
                const match = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
                if (!match) {
                    console.error(`Failed to parse Cloudinary URL: ${imageUrl}`);
                    return Promise.resolve();
                }
                const publicId = match[1];
                return cloudinary.uploader.destroy(publicId).catch(err => {
                    console.error(`Failed to delete image ${publicId}:`, err);
                });
            });
            await Promise.all(deletePromises);
        }

        await Product.findByIdAndDelete(productId);


        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function getAllOrders(req, res) {
    try {
        const orders = await Order.find().populate('userId', "name email")
            .populate('items.productId')
            .sort({ createdAt: -1 }); // Newest orders first
        return res.status(200).json({ orders });
    } catch (error) {
        console.error('Error fetching orders:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function updateOrderStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ['Pending', 'shipped', 'delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid order status.' });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        order.status = status;

        if (status === 'shipped' && !order.shippedAt) {
            order.shippedAt = new Date();
        }

        if (status === 'delivered' && !order.deliveredAt) {
            order.deliveredAt = new Date();
        }

        await order.save();

        return res.status(200).json({ message: 'Order status updated successfully.', order });
    } catch (error) {
        console.error('Error updating order status:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function getAllCustomers(_, res) {
    try {
        const customers = await User.find().sort({ createdAt: -1 });
        return res.status(200).json({ customers });
    } catch (error) {
        console.error('Error fetching customers:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }

}


export async function getDashboardStats(_, res) {
    try {
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        const totalCustomers = await User.countDocuments();

        const totalSalesAgg = await Order.aggregate([
            { $group: { _id: null, totalSales: { $sum: "$totalPrice" } } }
        ]);

        const totalSales = totalSalesAgg[0] ? totalSalesAgg[0].totalSales : 0;

        return res.status(200).json({
            totalProducts,
            totalOrders,
            totalCustomers,
            totalSales
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}