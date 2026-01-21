import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

const formatCart = (cart) => {
    // Filter out items where productId is null (population failed) or undefined
    const validItems = (cart.items || []).filter(item => item.productId);

    const items = validItems.map(item => {
        const product = item.productId;
        const isPopulated = product && product.name;

        return {
            id: item._id.toString(),
            productId: isPopulated ? product._id.toString() : item.productId.toString(),
            quantity: item.quantity,
            product: isPopulated ? {
                id: product._id.toString(),
                name: product.name,
                price: product.price,
                imageUrl: Array.isArray(product.imageUrl) ? product.imageUrl[0] : (product.imageUrl || ""),
                description: product.description,
                stock: product.stock,
                categoryId: product.category
            } : null
        };
    });

    const totalAmount = items.reduce((acc, item) => {
        if (item.product) {
            return acc + (item.product.price * item.quantity);
        }
        return acc;
    }, 0);

    return {
        id: cart._id,
        userId: cart.userId,
        clerkId: cart.clerkId,
        items,
        totalAmount
    };
};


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
                userId: req.user._id, // Fixed field name
                clerkId,
                items: [{ productId, quantity }]
            });
            await cart.populate('items.productId');
            return res.status(200).json({ data: formatCart(cart) });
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
        await cart.populate('items.productId');
        res.status(200).json({ data: formatCart(cart) });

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
                userId: req.user._id, // Fixed field name
                clerkId,
                items: []
            });
            return res.status(200).json({ data: formatCart(cart) });
        }
        res.status(200).json({ data: formatCart(cart) });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function removeFromCart(req, res) {
    try {
        const clerkId = req.user.clerkId;
        const { productId } = req.params;

        let cart = await Cart.findOne({ clerkId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        cart.items.splice(itemIndex, 1);

        await cart.save();
        await cart.populate('items.productId');
        res.status(200).json({ data: formatCart(cart) });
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
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Quantity must be a positive integer" });
        }

        let cart = await Cart.findOne({ clerkId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }

        //check if product exists and validate stock
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (quantity > product.stock) {
            return res.status(400).json({ message: "Insufficient stock available" });
        }

        cart.items[itemIndex].quantity = quantity;

        await cart.save();
        await cart.populate('items.productId');
        res.status(200).json({ data: formatCart(cart) });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}