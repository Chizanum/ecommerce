import { Category } from "../models/category.model.js";

// Get all categories
export async function getAllCategories(req, res) {
    try {
        const categories = await Category.find({ isActive: true }).sort({ name: 1 });

        // Map to ensure consistent format if needed, though direct return is fine
        const responseData = categories.map((cat) => ({
            id: cat._id.toString(),
            name: cat.name,
            imageUrl: cat.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
            description: `All ${cat.name} products`
        }));

        return res.status(200).json({ data: responseData });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

// Create a new category
export async function createCategory(req, res) {
    try {
        const { name, imageUrl } = req.body;

        if (!name) {
            return res.status(400).json({ message: "Category name is required" });
        }

        const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
        if (existing) {
            return res.status(400).json({ message: "Category already exists" });
        }

        const category = await Category.create({ name, imageUrl });
        return res.status(201).json({ message: "Category created", data: category });
    } catch (error) {
        console.error('Error creating category:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}

// Delete a category
export async function deleteCategory(req, res) {
    try {
        const { id } = req.params;
        await Category.findByIdAndDelete(id);
        return res.status(200).json({ message: "Category deleted" });
    } catch (error) {
        console.error('Error deleting category:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
}
