import { Inngest } from "inngest";
import {User} from "../models/user.model.js";
import { connectDB } from './db.js';

export const inngest = new Inngest({ id: "ecommerce-app" });

const syncUser = inngest.createFunction(
{id: "sync-user"},
{event: "clerk/user.created"},
async ({ event }) => {
    await connectDB();
    const {id, email_addresses, first_name, last_name, profile_image_url} = event.data;

    const newUser = {
        clerkId: id,
        email: email_addresses[0]?.email_address,
        nname: `${first_name || ""} ${last_name || ""}`.trim() || "User",
        imageUrl: profile_image_url,
        addresses: [],
        wishlist: [], 
    }

    await User.create(newUser);
}
);
const deleteUserFromDB = inngest.createFunction(
{id: "delete-user"},
{event: "clerk/user.deleted"},
async ({ event }) => {
    await connectDB();
    const {id} = event.data;

    await User.deleteOne({clerkId: id});
}
);

export const functions = [syncUser, deleteUserFromDB]