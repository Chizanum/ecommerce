import { Inngest } from "inngest";
import { User } from "../models/user.model.js";
import { connectDB } from './db.js';
import { sendOrderConfirmationEmails } from './nodemailer.js';
import { Order } from '../models/order.model.js';
import { ENV } from "./env.js";

const isCloud = ENV.INNGEST_EVENT_KEY && ENV.INNGEST_EVENT_KEY !== 'your_inngest_event_key_here';

export const inngest = new Inngest({
    id: "ecommerce-app",
    eventKey: isCloud ? ENV.INNGEST_EVENT_KEY : undefined,
    // Force local mode behavior (tunnel) even if Event Key is present.
    // This allows the local server to receive events via the Dev Server.
    baseUrl: "http://localhost:8288"
});

const syncUser = inngest.createFunction(
    { id: "sync-user" },
    { event: "clerk/user.created" },
    async ({ event }) => {
        await connectDB();
        const { id, email_addresses, first_name, last_name, profile_image_url } = event.data;

        const newUser = {
            clerkId: id,
            email: email_addresses[0]?.email_address,
            name: `${first_name || ""} ${last_name || ""}`.trim() || "User",
            imageUrl: profile_image_url,
            addresses: [],
            wishlist: [],
        }

        await User.create(newUser);
    }
);

const deleteUserFromDB = inngest.createFunction(
    { id: "delete-user" },
    { event: "clerk/user.deleted" },
    async ({ event }) => {
        await connectDB();
        const { id } = event.data;

        await User.deleteOne({ clerkId: id });
    }
);

const notifyAdminOrder = inngest.createFunction(
    { id: "notify-admin-order" },
    { event: "order.created" },
    async ({ event }) => {
        const { orderId } = event.data;
        console.log(`📡 Inngest: Triggering notifyAdminOrder for ${orderId}`);

        await connectDB();
        // Populate userId to access the customer's email from the User model
        const order = await Order.findById(orderId).populate('userId');

        if (!order) {
            console.error(`❌ Inngest: Order ${orderId} not found`);
            return;
        }

        console.log(`📧 Inngest: Generating invoices and sending emails for order ${orderId}`);
        await sendOrderConfirmationEmails(order);
        console.log(`✅ Inngest: Notifications complete for ${orderId}`);
    }
);

export const functions = [syncUser, deleteUserFromDB, notifyAdminOrder]