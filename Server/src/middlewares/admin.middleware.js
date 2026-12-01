import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/AsyncHandler";


export const isAdmin = asyncHandler(async(req, _, next) => {
    if(req.user?.role !== "admin"){
        throw new ApiError(403, "Access denied");
    }
    next();
});

