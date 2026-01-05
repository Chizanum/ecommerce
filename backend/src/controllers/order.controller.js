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

        if (typeof totalPrice !== 'number' || totalPrice <= 0) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: "Valid total price is required" });
        }

        // Validate products and reduce stock atomically
        const productUpdates = [];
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
            const product = await Product.findById(item.productId).session(session);
            if (!product) {
                await session.abortTransaction();
                session.endSession();
                return res.status(404).json({ message: `Product with ID ${item.productId} not found` });
            }
            if (product.stock < item.quantity) {
                await session.abortTransaction();
                session.endSession();
                return res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
            }
            productUpdates.push({ product, quantity: item.quantity });
        }
        const order = await Order.create([{
            user: userID,
            clerkId: req.user.clerkId,
            items,
            shippingAddress,
            paymentResult,
            totalPrice,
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
