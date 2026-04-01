import User from "../models/User.js";
import { connectDB } from "./db.js";

// This will handle signals from Clerk webhooks or direct user operations
export const syncUserWithDatabase = async (clerkId, userData) => {
  try {
    await connectDB();

    const { email, name, image } = userData;

    const user = await User.findOneAndUpdate(
      { clerkId },
      {
        email,
        name,
        profileImage: image,
      },
      { upsert: true, new: true }
    );

    console.log("User synced successfully:", user);
    return user;
  } catch (error) {
    console.error("Error syncing user:", error);
    throw error;
  }
};

export const deleteUserFromDatabase = async (clerkId) => {
  try {
    await connectDB();
    await User.deleteOne({ clerkId });
    console.log("User deleted successfully:", clerkId);
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};
