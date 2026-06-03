import { User } from "../models/user.models.js";
import { asyncHandler } from "../utils/async_handler.js";
import { ApiError } from "../utils/api_error.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { ProjectMem } from "../models/projectmember.models.js";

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
            throw new ApiError(401, "Invalid Access Token at the user");
        }

        req.user = user;

        next();
    } catch (error) {
        throw new ApiError(401, "Invalid Access Tokenyyyy");
    }
});

export const validateProjectPermission = (roles = []) => {
    return asyncHandler(async (req, res, next) => {
        const { projectId } = req.params;

        if (!projectId) {
            throw new ApiError(400, "project id is missing");
        }

        const userId = new mongoose.Types.ObjectId(req.user._id); // we are asssuming that this middleware would only be
        //  executed after the verifyJWT middleware otherwise we wont have req.user

        const proj = await ProjectMem.findOne({
            user: userId,
            project: projectId,
        });

        if (!proj) {
            throw new ApiError(400, "project not found");
        }

        let curRole = proj.role;

        req.user.role = curRole;

        if (!roles.includes(curRole)) {
            throw new ApiError(
                403,
                "You do not have permission to perform this action",
            );
        }

        next();
    });
};

export { verifyJWT };
