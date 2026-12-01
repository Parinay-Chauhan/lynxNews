import { User } from "../models/user.model";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/AsyncHandler";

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


export { registerUser }