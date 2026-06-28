import mongoose, { Schema } from "mongoose";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const projMemSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            trim: true,
            required: true,
        },

        project: {
            type: Schema.Types.ObjectId,
            ref: "Project",
            trim: true,
            required: true,
        }, 

        role: {
            type: String,
            enum: AvailableUserRoles,
            default: UserRolesEnum.MEMBER,
        },
    },
    { timestamps: true },
);

export const ProjectMem = mongoose.model("ProjectMem", projMemSchema);
