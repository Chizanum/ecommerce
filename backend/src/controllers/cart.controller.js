import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";


export async function addToCart(req, res) {
    try {
        const { productId, quantity = 1 } = req.body;
        const clerkId = req.user.clerkId;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be a positive integer" });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock available" });
        }

        let cart = await Cart.findOne({ clerkId });

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                clerkId,
                items: [{ productId, quantity }]
            });
            await cart.save();
            return res.status(200).json(cart);
        }

        const existingItemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
        if (existingItemIndex !== -1) {

            const newQuantity = cart.items[existingItemIndex].quantity + quantity;
            if (newQuantity > product.stock) {
                return res.status(400).json({ message: "Insufficient stock available" });
            }
            cart.items[existingItemIndex].quantity = newQuantity;


        } else {
            cart.items.push({ productId, quantity });
        }

        await cart.save();
        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function getCart(req, res) {
    try {
        const clerkId = req.user.clerkId;
        let cart = await Cart.findOne({ clerkId }).populate('items.productId');
        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                clerkId,
                items: []
            });
            return res.status(200).json({ cart });
        }
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function removeFromCart(req, res) {
    try {
        const clerkId = req.user.clerkId;
        const { Id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be a positive integer" });
        }

        let cart = await Cart.findOne({ clerkId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item._id.toString() === Id);
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        //check if product exists and validate stock
        const cartItem = cart.items[itemIndex];
        const product = await Product.findById(cartItem.productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (quantity > cartItem.quantity) {
            return res.status(400).json({ message: "Cannot remove more than existing quantity" });
        }

        if (quantity < cartItem.quantity) {
            cart.items[itemIndex].quantity -= quantity;
        } else {
            cart.items.splice(itemIndex, 1);
        }


        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function clearCart(req, res) {
    try {
        const clerkId = req.user.clerkId;
        let cart = await Cart.findOne({ clerkId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        cart.items = [];
        await cart.save();
        res.status(200).json({ message: "Cart cleared successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function updateCartItem(req, res) {
    try {
        const clerkId = req.user.clerkId;
        const { Id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be a positive integer" });
        }

        let cart = await Cart.findOne({ clerkId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item._id.toString() === Id);
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        //check if product exists and validate stock
        const cartItem = cart.items[itemIndex];
        const product = await Product.findById(cartItem.productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock available" });
        }

        cart.items[itemIndex].quantity = quantity;

        await cart.save();
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}