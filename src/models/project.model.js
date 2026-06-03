import mongoose, { Schema } from "mongoose";

const projSchema = new Schema(
    {
        name: {
            type: String,
            trim: true,
            required: true,
            unique: true,
        },
        descp: {
            type: String,
            trim: true,
            required: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

export const Project = mongoose.model("Project", projSchema);
