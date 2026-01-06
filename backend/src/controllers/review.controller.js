import { Order } from "../models/order.model.js";
import { Review } from "../models/review.model.js";
import { Product } from "../models/product.model.js";



export async function createReview(req, res) {
    try {
        const { orderId, productId, rating } = req.body;
        const userId = req.user.id;

        //check if order exists and is delivered
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        if (order.clerkId !== req.user.clerkId) {
            return res.status(403).json({ message: "You are not authorized to review this order." });
        }

        if (order.status !== "Delivered") {
            return res.status(400).json({ message: "You can only review delivered orders." });
        }

        //check if product is in the order
        const productInOrder = order.items.find(
            (item) => item.productId.toString() === productId
        );
        if (!productInOrder) {
            return res.status(400).json({ message: "Product not found in the order." });
        }

        // Check if the user has already reviewed this order
        const existingReview = await Review.findOne({ userId, orderId, productId });
        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this order." });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5." });
        }

        const newReview = new Review({
            userId,
            orderId,
            productId,
            rating,
        });



        await newReview.save();

        //update product average rating and number of reviews
        const product = await Product.findById(productId);
        if (product) {
            product.totalReviews += 1;
            product.averageRating =
                (product.averageRating * (product.totalReviews - 1) + rating) /
                product.totalReviews;
            await product.save();
        }
        res.status(201).json(newReview);
    } catch (error) {
        console.error("Error creating review:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function deleteReview(req, res) {
    try {
        const reviewId = req.params.id;
        const userId = req.user.id;

        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        // Ensure the user owns the review
        if (review.userId.toString() !== userId.toString()) {
            return res.status(403).json({ message: "You are not authorized to delete this review." });
        }

        

        await Review.findByIdAndDelete(reviewId);

        const ratingToRemove = review.rating;
        const productIdToUpdate = review.productId;

        //update product average rating and number of reviews
        const product = await Product.findById(productIdToUpdate);
        if (product) {
            product.totalReviews -= 1;
            if (product.totalReviews > 0) {
                product.averageRating =
                    (product.averageRating * (product.totalReviews + 1) - ratingToRemove) /
                    product.totalReviews;
            } else {
                product.averageRating = 0;
            }
            await product.save();
        }
    
        res.status(200).json({ message: "Review deleted successfully" });
    } catch (error) {
        console.error("Error deleting review:", error);
        res.status(500).json({ message: "Internal server error" });
    }
} 