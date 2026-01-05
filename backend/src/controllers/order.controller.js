import { User } from "../models/user.model.js";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { Review } from "../models/review.model.js";


export const createOrder = async (req, res) => {
    try {
        const userID = req.user.id;
        const { items, shippingAddress, paymentResult, totalPrice } = req.body;

        if(!items || items.length === 0) {
            return  res.status(400).json({ message: "Order must contain at least one item" });
        }

        // Validate that all products exist and have sufficient stock 
        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(404).json({ message: `Product with ID ${item.name} not found` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
            }
        }
        const order = await Order.create({
            user: userID,
            clerkId: req.user.clerkId, 
            items,
            shippingAddress,
            paymentResult,
            totalPrice,
         });


        // Reduce stock for each product
        for (const item of items) {
            const product = await Product.findById(item.productId);
            product.stock -= item.quantity;
            await product.save();
        }

        res.status(201).json(order); 
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const getUserOrders = async (req, res) => {
    try {
        const userID = req.user.id;
        const orders =  await Order.find({ clerkId: req.user.clerkId }).populate("items.product").sort({ createdAt: -1 });

        //check if orders have been reviewed by the user
        const ordersWithReviewStatus = await Promise.all(orders.map(async (order) => {
            const review = await Review.findOne({ userId: userID, orderId: order._id });
            return {...order.toObject(), isReviewed: !!review };
        }));
 

        res.status(200).json({ orders: ordersWithReviewStatus });
    } catch (error) {
        console.error("Error fetching user orders:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}
