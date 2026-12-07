import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { ensureSecureCloudinaryUrl } from "../utils/cloudinary.js";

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
            type: String,
            set: ensureSecureCloudinaryUrl,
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

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};


userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            role: this.role,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRATION
        },
    );
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRATION || "7d",
        },
    );
};

export const User = mongoose.model("User", userSchema);