import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,    // duplicate usernames allowed ho jaayenge
            lowercase: true, // "Parinay" aur "parinay" alag users ban jaayenge
            trim: true,      // leading/trailing spaces
            index: true,     // search fast karna hai toh
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        fullName: {
            type: String,
            trim: true,
            required: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },
        avatar: {
            type: String
        },
        avatarPublicId: {
            type: String
        },
        role: {
            type: String,
            enum: ["user", "author", "editor", "admin"],
            default: "user",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        refreshToken: {
            type: String,
            select: false,
        },
        lastLoginAt: {
            type: Date,
            default: null,
        }
    },
    { timestamps: true }
);


export const User = mongoose.model("User", userSchema);