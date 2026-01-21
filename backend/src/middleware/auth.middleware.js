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
  console.log("Admin Check Debug:");
  console.log("User Email:", req.user?.email);
  console.log("User Role:", req.user?.role);
  console.log("Env Admin Email:", ENV.ADMIN_EMAIL);

  const adminEmails = (ENV.ADMIN_EMAIL || "").split("||").map(email => email.trim().toLowerCase());
  const userEmail = req.user.email?.toLowerCase();

  console.log("Allowed Admin Emails:", adminEmails);

  if ((req.user.role === 'admin') || (userEmail && adminEmails.includes(userEmail))) {
    next();
  } else {
    console.log("Admin check failed.");
    return res.status(403).json({ message: "Forbidden: Admins only." });
  }
}; 