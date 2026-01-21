import mongoose from 'mongoose';
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { Review } from "../models/review.model.js";
import { Cart } from "../models/cart.model.js";
import { inngest } from "../config/inngest.js";


export const createOrder = async (req, res) => {
    const MAX_RETRIES = 3;
    let retryCount = 0;

    while (retryCount < MAX_RETRIES) {
        let session = await mongoose.startSession();
        try {
            session.startTransaction();

            const { items, shippingAddress, paymentResult } = req.body;

            if (!Array.isArray(items) || items.length === 0) {
                await session.abortTransaction();
                return res.status(400).json({ message: "Order must contain at least one item" });
            }

            if (!shippingAddress) {
                await session.abortTransaction();
                return res.status(400).json({ message: "Shipping address is required" });
            }

            // Validate products and reduce stock atomically
            const productMap = new Map();
            let calculatedTotal = 0;

            for (const item of items) {
                if (!item.productId) {
                    await session.abortTransaction();
                    return res.status(400).json({ message: "Product ID is required for each item" });
                }
                if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                    await session.abortTransaction();
                    return res.status(400).json({ message: "Item quantity must be a positive integer" });
                }

                const productIdStr = item.productId.toString();
                const existingQty = productMap.get(productIdStr) || 0;
                productMap.set(productIdStr, existingQty + item.quantity);
            }

            const productUpdates = [];
            const productDetailsMap = new Map();
            for (const [productId, totalQuantity] of productMap.entries()) {
                const product = await Product.findById(productId).session(session);
                if (!product) {
                    await session.abortTransaction();
                    return res.status(404).json({ message: `Product with ID ${productId} not found` });
                }
                if (product.stock < totalQuantity) {
                    await session.abortTransaction();
                    return res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
                }
                calculatedTotal += product.price * totalQuantity;
                productUpdates.push({ product, quantity: totalQuantity });
                productDetailsMap.set(productId, product);
            }

            const orderItems = [];
            for (const item of items) {
                const product = productDetailsMap.get(item.productId.toString());
                orderItems.push({
                    productId: product._id,
                    name: product.name,
                    quantity: item.quantity,
                    price: product.price,
                    image: Array.isArray(product.imageUrl) ? product.imageUrl[0] : (product.imageUrl || "")
                });
            }

            const order = await Order.create([{
                userId: req.user._id,
                clerkId: req.user.clerkId,
                items: orderItems,
                shippingAddress,
                paymentResult,
                totalPrice: calculatedTotal,
                status: 'Pending'
            }], { session });

            for (const { product, quantity } of productUpdates) {
                product.stock -= quantity;
                await product.save({ session });
            }

            await Cart.findOneAndUpdate(
                { clerkId: req.user.clerkId },
                { $set: { items: [] } },
                { session }
            );

            await session.commitTransaction();

            // Success! Return response
            const mappedOrder = {
                ...order[0].toObject(),
                id: order[0]._id.toString()
            };

            // Send notification asynchronously
            console.log(`🔔 Triggering order.created notification for order: ${order[0]._id}`);
            inngest.send({
                name: "order.created",
                data: { orderId: order[0]._id.toString() },
            }).then(() => console.log('✅ Inngest event dispatched source: createOrder'))
                .catch(err => console.error("❌ Inngest dispatch error:", err.message));

            return res.status(201).json({ data: mappedOrder });

        } catch (error) {
            await session.abortTransaction();

            if (error.hasErrorLabel && error.hasErrorLabel('TransientTransactionError') && retryCount < MAX_RETRIES - 1) {
                retryCount++;
                console.log(`Retrying transaction due to WriteConflict (${retryCount}/${MAX_RETRIES})`);
                continue;
            }

            console.error("Error creating order:", error);
            return res.status(500).json({ message: "Internal server error" });
        } finally {
            await session.endSession();
        }
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ clerkId: req.user.clerkId }).populate("items.productId").sort({ createdAt: -1 });

        const orderIds = orders.map(order => order._id);
        const reviews = await Review.find({
            userId: req.user._id,
            orderId: { $in: orderIds }
        }).select('orderId');

        const reviewedOrderIds = new Set(reviews.map(r => r.orderId.toString()));

        const ordersWithReviewStatus = orders.map(order => ({
            ...order.toObject(),
            id: order._id.toString(),
            isReviewed: reviewedOrderIds.has(order._id.toString())
        }));

        res.status(200).json({ data: ordersWithReviewStatus });
    } catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findOne({ _id: id, clerkId: req.user.clerkId });

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        const mappedOrder = {
            ...order.toObject(),
            id: order._id.toString()
        };

        res.status(200).json({ data: mappedOrder });
    } catch (error) {
        console.error("Error fetching order by ID:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
