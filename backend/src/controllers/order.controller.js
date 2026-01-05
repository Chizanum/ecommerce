import mongoose from 'mongoose';
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { Review } from "../models/review.model.js";


export const createOrder = async (req, res) => {
    let session;
    try {
        session = await mongoose.startSession();
        session.startTransaction();
    } catch (err) {
        if (session) {
            session.endSession();
        }
        console.error("Error starting transaction:", err);
        return res.status(500).json({ message: "Internal server error" });
    }

    try {
        const userID = req.user.id;
        const { items, shippingAddress, paymentResult, totalPrice } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "Order must contain at least one item" });
        }

        if (!shippingAddress) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "Shipping address is required" });
        }

        // Validate products and reduce stock atomically
        const productMap = new Map();
        let calculatedTotal = 0;
        // First pass: aggregate quantities by productId
        
        for (const item of items) {
            if (!item.productId) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: "Product ID is required for each item" });
            }
            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: "Item quantity must be a positive integer" });
            }

            const productIdStr = item.productId.toString();
            const existingQty = productMap.get(productIdStr) || 0;
            productMap.set(productIdStr, existingQty + item.quantity);
        }

             // Second pass: validate products and check stock for aggregated quantities
        const productUpdates = [];
        for (const [productId, totalQuantity] of productMap.entries()) {
            const product = await Product.findById(productId).session(session);
            if (!product) {
                await session.abortTransaction();
                session.endSession();
                return res.status(404).json({ message: `Product with ID ${productId} not found` });
            }
            if (product.stock < totalQuantity) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: `Insufficient stock for product ${product.name}. Requested: ${totalQuantity}, Available: ${product.stock}` });
            }
            calculatedTotal += product.price * totalQuantity;
            productUpdates.push({ product, quantity: totalQuantity });
        }

        // Optional: validate client's totalPrice matches calculated (if you want to keep it for verification)
        if (totalPrice && Math.abs(totalPrice - calculatedTotal) > 0.01) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "Price mismatch detected" });
        }

        const order = await Order.create([{
            user: userID,
            clerkId: req.user.clerkId,
            items,
            shippingAddress,
            paymentResult,
            totalPrice: calculatedTotal,
        }], { session });


        // Reduce stock for validated products
        for (const { product, quantity } of productUpdates) {
            product.stock -= quantity;
            await product.save({ session });
        }

        await session.commitTransaction();
        session.endSession();

        res.status(201).json(order[0]);
    } catch (error) {
        try {
            await session.abortTransaction();
        } catch (abortErr) {
            console.error("Error aborting transaction:", abortErr);
        }
        session.endSession();
        console.error("Error creating order:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const userID = req.user.id;
        const orders = await Order.find({ clerkId: req.user.clerkId }).populate("items.product").sort({ createdAt: -1 });

        // Fetch all reviews for this user's orders in a single query
        const orderIds = orders.map(order => order._id);
        const reviews = await Review.find({
            userId: userID,
            orderId: { $in: orderIds }
        }).select('orderId');

        // Create a Set of reviewed order IDs for O(1) lookup
        const reviewedOrderIds = new Set(reviews.map(r => r.orderId.toString()));

        // Map orders with review status
        const ordersWithReviewStatus = orders.map(order => ({
            ...order.toObject(),
            isReviewed: reviewedOrderIds.has(order._id.toString())
        }));


        res.status(200).json({ orders: ordersWithReviewStatus });
    } catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
