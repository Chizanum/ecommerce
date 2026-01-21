import cloudinary from '../config/cloudinary.js';
import { Product } from '../models/product.model.js';
import { Order } from '../models/order.model.js';
import { User } from '../models/user.model.js';
import { Cart } from '../models/cart.model.js';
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

export async function getAllProducts(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search;
        const category = req.query.categoryId || req.query.category;
        const sortBy = req.query.sortBy || 'newest';

        let query = {};
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }
        if (category && category !== 'All') {
            // Assuming category is stored as a string ID or name. 
            // If filter sends 'All', we should ignore it.
            query.category = category;
        }

        let sort = {};
        switch (sortBy) {
            case 'price_asc':
                sort = { price: 1 };
                break;
            case 'price_desc':
                sort = { price: -1 };
                break;
            case 'recent':
            case 'newest':
            default:
                sort = { createdAt: -1 };
                break;
        }

        const [products, total] = await Promise.all([
            Product.find(query).sort(sort).skip(skip).limit(limit),
            Product.countDocuments(query)
        ]);

        const mappedProducts = products.map(p => ({
            ...p.toObject(),
            id: p._id.toString(),
            imageUrl: p.imageUrl[0] || '',
            images: p.imageUrl,
            categoryId: p.category
        }));

        return res.status(200).json({
            data: mappedProducts,
            products: mappedProducts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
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
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search;

        let query = {};
        if (search) {
            // Check if it's a valid ObjectId for exact match, otherwise could be regex on other fields if needed
            if (mongoose.Types.ObjectId.isValid(search)) {
                query._id = search;
            }
        }

        const [orders, total] = await Promise.all([
            Order.find(query)
                .populate('userId', "name email")
                .populate('items.productId')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Order.countDocuments(query)
        ]);

        return res.status(200).json({
            orders,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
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
        const validStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid order status.' });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        order.status = status;

        if (status === 'Shipped' && !order.shippedAt) {
            order.shippedAt = new Date();
        }

        if (status === 'Delivered' && !order.deliveredAt) {
            order.deliveredAt = new Date();
        }

        await order.save();

        return res.status(200).json({ message: 'Order status updated successfully.', order });
    } catch (error) {
        console.error('Error updating order status:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

export async function getAllCustomers(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search;

        let query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const [customers, total] = await Promise.all([
            User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            User.countDocuments(query)
        ]);

        return res.status(200).json({
            customers,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error fetching customers:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }

}

export async function getCustomerById(req, res) {
    try {
        const { id } = req.params;
        const user = await User.findById(id)
            .populate('wishlist')
            .populate({
                path: 'lastViewedProducts.productId',
                model: 'Product'
            });

        if (!user) {
            return res.status(404).json({ message: "Customer not found" });
        }

        const orders = await Order.find({ userId: id }).sort({ createdAt: -1 });

        const cart = await Cart.findOne({ userId: id }).populate('items.productId');

        // Calculate total spent (excluding cancelled orders)
        const totalSpent = orders.reduce((total, order) => {
            if (order.status !== 'Cancelled') {
                return total + order.totalPrice;
            }
            return total;
        }, 0);

        return res.status(200).json({
            user,
            orders,
            cart,
            totalSpent
        });
    } catch (error) {
        console.error('Error fetching customer details:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}


// Update user role (admin only)
export async function updateUserRole(req, res) {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: "Invalid role." });
        }

        const user = await User.findByIdAndUpdate(
            id,
            { role },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.status(200).json({ message: "User role updated.", user });
    } catch (error) {
        console.error("Error updating user role:", error);
        return res.status(500).json({ message: "Internal server error." });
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