import { User } from "../models/user.model.js";
import { Product } from "../models/product.model.js";

export async function addAddress(req, res) {
    try {
        const { label, fullName, streetAddress, city, state, zipCode, country, phoneNumber, isDefault } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const newAddress = {
            label,
            fullName,
            streetAddress,
            city,
            state,
            zipCode,
            country,
            phoneNumber,
            isDefault: isDefault || false,
        };

        // If the new address is set as default, unset previous default addresses
        if (isDefault) {
            user.addresses.forEach(address => {
                address.isDefault = false;
            });
        }

        user.addresses.push(newAddress);
        await user.save();

        res.status(201).json({ message: "Address added successfully", address: newAddress });
    } catch (error) {
        console.error("Error adding address:", error);
        res.status(500).json({ message: "Internal server error" });
    }

}

export async function deleteAddress(req, res) {
    try {
        const addressId = req.params.id;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }


        user.addresses.pull(addressId);
        await user.save();

        res.status(200).json({ message: "Address deleted successfully" });
    } catch (error) {
        console.error("Error deleting address:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function getAllAddresses(req, res) {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ addresses: user.addresses });
    } catch (error) {
        console.error("Error fetching addresses:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function updateAddress(req, res) {
    try {
        const addressId = req.params.id;
        const { label, fullName, streetAddress, city, state, zipCode, country, phoneNumber, isDefault } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({ message: "Address not found" });
        }

        // Update address fields
        address.label = label || address.label;
        address.fullName = fullName || address.fullName;
        address.streetAddress = streetAddress || address.streetAddress;
        address.city = city || address.city;
        address.state = state || address.state;
        address.zipCode = zipCode || address.zipCode;
        address.country = country || address.country;
        address.phoneNumber = phoneNumber || address.phoneNumber;
        address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;

        // If setting this address as default, unset previous default addresses
        if (isDefault) {
            user.addresses.forEach(addr => {
                if (addr._id.toString() !== addressId) {
                    addr.isDefault = false;
                }
            });
        }

        await user.save();

        res.status(200).json({ message: "Address updated successfully", address });
    } catch (error) {
        console.error("Error updating address:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function addToWishlist(req, res) {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Verify product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }


        // Check if product is already in wishlist
        if (user.wishlist.includes(productId)) {
            return res.status(400).json({ message: "Product already in wishlist" });
        }

        user.wishlist.push(productId);
        await user.save();

        res.status(200).json({ message: "Product added to wishlist", wishlist: user.wishlist });
    } catch (error) {
        console.error("Error adding to wishlist:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function deleteFromWishlist(req, res) {
    try {
        const userId = req.user.id;
        const productId = req.params.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if product is not  in wishlist
        if (!user.wishlist.includes(productId)) {
            return res.status(400).json({ message: "Product not in wishlist" });
        }

        user.wishlist.pull(productId);
        await user.save();

        res.status(200).json({ message: "Product removed from wishlist", wishlist: user.wishlist });
    } catch (error) {
        console.error("Error removing from wishlist:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function getWishlist(req, res) {

    try {
        const userId = req.user.id;

        const user = await User.findById(userId).populate('wishlist');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({ wishlist: user.wishlist });
    } catch (error) {
        console.error("Error fetching wishlist:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function trackProductView(req, res) {
    try {
        const userId = req.user.id;
        const { productId } = req.params;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Remove if exists to bring to top
        const updatedHistory = user.lastViewedProducts.filter(item => item.productId.toString() !== productId);

        // Add to beginning
        updatedHistory.unshift({
            productId: productId,
            viewedAt: new Date()
        });

        // Keep max 20
        if (updatedHistory.length > 20) {
            updatedHistory.length = 20;
        }

        user.lastViewedProducts = updatedHistory;
        await user.save();

        res.status(200).json({ message: "View tracked" });
    } catch (error) {
        console.error("Error tracking view:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}