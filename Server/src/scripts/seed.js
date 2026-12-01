// src/scripts/seed.js
import dotenv from "dotenv";
import { User } from "../models/user.model.js";
import connectDB from "../db/index.js";

dotenv.config({
    path: "./.env" // root pe env file hai toh
});

const seedAdmin = async () => {
    try {
        await connectDB(); // tumhara existing connection use karega

        const existing = await User.findOne({ role: "admin" });
        if (existing) {
            console.log("Admin already exists — skipping");
            process.exit(0);
        }

        await User.create({
            username: process.env.ADMIN_USERNAME,
            email: process.env.ADMIN_EMAIL,
            password: process.env.ADMIN_PASSWORD,
            fullName: process.env.ADMIN_FULLNAME,
            role: "admin",
        });

        console.log("Admin created successfully");
        process.exit(0);

    } catch (error) {
        console.error("Seed failed:", error);
        process.exit(1);
    }
};

seedAdmin();