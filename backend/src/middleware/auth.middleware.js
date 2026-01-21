import { requireAuth } from "@clerk/express";
import { User } from "../models/user.model.js";
import { ENV } from "../config/env.js";

export const protectRoute = [
  requireAuth(),
  async (req, res, next) => {
    try {
      const clerkId = req.auth().userId;

      if (!clerkId) {
        return res.status(401).json({ message: "Unauthorized: No user ID found." });
      }

      const user = await User.findOne({ clerkId });

      if (!user) {
        return res.status(401).json({ message: "Unauthorized: User not found." });
      }

      user.lastActive = new Date();
      await user.save(); // Track activity

      req.user = user; // Attach user to request object
      next();
    } catch (error) {
      console.error("Error in protectRoute middleware:", error);
      return res.status(500).json({ message: "Internal server error." });
    }
  },
];

export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized: No user information." });
  }
  if ((req.user.role === 'admin') || (req.user.email?.toLowerCase() === ENV.ADMIN_EMAIL?.toLowerCase())) {
    next();
  } else {
    return res.status(403).json({ message: "Forbidden: Admins only." });
  }
}; 