import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import jwt from "jsonwebtoken";
import {
    deleteFromCloudinary,
    ensureSecureCloudinaryUrl,
    getSecureCloudinaryUrl,
    uploadOnCloudinary,
} from "../utils/cloudinary.js";

/** Returns cookie attributes safe for both local HTTP and cross-origin HTTPS production deploys. */
const getCookieOptions = () => {
    const isProduction =
        process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);
    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
    };
};

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken;
        user.lastLoginAt = new Date();
        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating tokens");
    }
}

const registerUser = asyncHandler(async (req, res) => {

    const { username, email, password, fullName } = req.body;

    if ([username, email, password, fullName].some((field) => !field?.trim())) {
        throw new ApiError(400, "All fields are required");
    }

    const existUser = await User.findOne({
        $or: [{ username }, { email }]

    });

    if (existUser) {
        throw new ApiError(409, "User with this credentials already exists")
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const userRole = (adminEmail && email.toLowerCase() === adminEmail) ? "admin" : "user"


    const user = await User.create({
        username,
        email,
        password,
        fullName,
        role: userRole,

    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");

    }

    res
        .status(201)
        .json(new ApiResponse(201, createdUser, "User registered successfully"))
})

const loginUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const identifier = (email || username || "").trim();

    if (!identifier || !password) {
        throw new ApiError(400, "Email/Username and password are required");
    }

    const user = await User.findOne({
        $or: [
            { email: identifier.toLowerCase() },
            { username: identifier },
        ],
    }).select("+password");

    if (!user) {
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");

    };

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    // const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const userObject = user.toObject();
    delete userObject.password;
    delete userObject.refreshToken;
    if (userObject.avatar) {
        userObject.avatar = ensureSecureCloudinaryUrl(userObject.avatar);
    }

    const options = getCookieOptions();

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: userObject, accessToken, refreshToken
                    // user: loggedInUser, accessToken, refreshToken
                },
                "User logged in successfully"
            )
        )
})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1,
            },
        },
        { returnDocument: "after" }
    )

    const options = getCookieOptions();

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(new ApiResponse(200, {}, "User logged out"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorize request")
    }

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

    const user = await User.findById(decodedToken?._id).select("+refreshToken");

    if (!user) {
        throw new ApiError(401, "Invalid refresh token")

    }
    if (incomingRefreshToken !== user?.refreshToken) {
        throw new ApiError(401, "Refresh token is expired or used")

    }

    const options = getCookieOptions();

    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshTokens(user._id);

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    accessToken, refreshToken: newRefreshToken
                },
                "Access token refreshed"
            )
        )
})

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
        throw new ApiError(400, "Password does not match")

    }

    const user = await User.findById(req.user?._id).select("+password");
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password")
    }

    user.password = newPassword
    await user.save({ validateBeforeSave: false })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Password changed successfully"))
})

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, req.user, "User fetched successfully"))
})

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullName } = req.body

    if (!fullName) {
        throw new ApiError(400, "Full name is required")
    }
    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,   // fullName: fullName
                // email,      // email: email 
            }
        },
        { returnDocument: "after" }

    ).select("-password -refreshToken")

    return res
        .status(200)
        .json(new ApiResponse(200, user, "Account details updated successfully"))
})

const updateUserAvatar = asyncHandler(async (req, res) => {

    const avatarFile = req.file?.buffer || req.file?.path;

    if (!avatarFile) {
        throw new ApiError(400, "Avatar file is missing")
    }

    // purana avatar delete karo
    if (req.user?.avatarPublicId) {
        await deleteFromCloudinary(req.user.avatarPublicId);
    }

    const avatar = await uploadOnCloudinary(avatarFile);
    const avatarUrl = getSecureCloudinaryUrl(avatar);

    if (!avatarUrl) {
        throw new ApiError(400, "Error while uploading avatar")
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                avatar: avatarUrl,
                avatarPublicId: avatar.public_id
            }
        },
        { returnDocument: "after" }
    ).select("-password -refreshToken")

    return res
        .status(200)
        .json(new ApiResponse(200, user, "Avatar updated successfully"));

})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
}
