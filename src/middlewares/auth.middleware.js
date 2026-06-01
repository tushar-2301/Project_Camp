import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/async_handler.js";
import { ApiError } from "../utils/api_error.js";
import jwt from "jsonwebtoken";

const verifyJWT = asyncHandler(async (req, res, next) => {
    const token =
        req.cookies?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");

    console.log(
        `Printing the AccessToken as received from the cookie/header : ${token}`,
    );

    if (!token) {
        throw new ApiError(401, "Unauthorized Request");
    }

    try {
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        console.log(`Printing the DECODED AccessToken : ${decodedToken}`);

        const user = await User.findById(decodedToken?._id).select(
            "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
        ); //why do i have to use ? here i absolutely need to have an id in the payload

        if (!user) {
            throw new ApiError(401, "Invalid Access Token");
        }

        req.user = user;

        next();
    } catch (error) {
        throw new ApiError(401, "Invalid Access Token");
    }
});

export { verifyJWT };
