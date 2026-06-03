import mongoose, { Schema } from "mongoose";
import { AvailableTasksStatus, TasksStatusEnum } from "../utils/constants.js";
import { type } from "node:os";

const taskSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        descp: String,

        project: {
            type: Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        assignedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },

        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },

        status: {
            type: String,
            enum: AvailableTasksStatus,
            default: TasksStatusEnum.TODO,
        },

        attachment: {
            type: [
                {
                    url: String,
                    mimetype: String,
                    size: Number,
                },
            ],
            default: [],
        },
    },
    { timestamps: true },
);

export const Tasks = mongoose.model("Tasks", taskSchema);
