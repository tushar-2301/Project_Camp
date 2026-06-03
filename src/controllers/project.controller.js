import { User } from "../models/user.models.js";
import { Project } from "../models/project.model.js";
import { ProjectMem } from "../models/projectmember.models.js";
import { Tasks } from "../models/task.model.js";
import { ApiResponse } from "../utils/api_response.js";
import { ApiError } from "../utils/api_error.js";
import { asyncHandler } from "../utils/async_handler.js";
import mongoose from "mongoose";
import { UserRolesEnum, AvailableUserRoles } from "../utils/constants.js";

// read the last prompt of both the chats, and understand the concept of joins in sql fully,
//  pura sql me samjh pehle, haa theeke sql padhle, fir uske baad lookup padhna

//what are RESTful APIs search about it

//getProjects complete krna hai abhi

const getProjects = asyncHandler(async (req, res) => {
    console.log("enneterd");
    const projects = await ProjectMem.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(req.user._id),
            },
        },
        {
            $lookup: {
                from: "projects",
                localField: "project",
                foreignField: "_id",
                as: "projects",
                pipeline: [
                    {
                        $lookup: {
                            from: "projectmems",
                            localField: "_id",
                            foreignField: "project",
                            as: "projectmembers",
                        },
                    },
                    {
                        $addFields: {
                            members: {
                                $size: "$projectmembers",
                            },
                        },
                    },
                ],
            },
        },
        {
            $unwind: "$projects",
            // $addFields: {
            //     projects: {
            //         $arrayElemAt: ["$projects", 0],
            //     },
            // },
            // or even this works ==>  $unwind: "$projects",
        },
        {
            $project: {
                project: {
                    _id: "$projects._id",
                    name: "$projects.name",
                    descp: "$projects.descp",
                    members: "$projects.members",
                    createdAt: "$projects.createdAt",
                    createdBy: "$projects.createdBy",
                },
                role: 1,
                _id: 0,
            },
        },
    ]);
    return res
        .status(200)
        .json(new ApiResponse(200, projects, "Projects fetched successfully"));
});

const getProjectById = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found in the getProjectById");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, project, "Project fetched successfully"));
});

const createProject = asyncHandler(async (req, res) => {
    const { name, descp } = req.body;

    const proj = await Project.create({
        name: name,
        descp: descp,
        createdBy: new mongoose.Types.ObjectId(req.user._id),
    });

    await ProjectMem.create({
        user: new mongoose.Types.ObjectId(req.user._id),
        project: new mongoose.Types.ObjectId(proj._id),
        role: UserRolesEnum.ADMIN,
    });

    return res
        .status(201)
        .json(new ApiResponse(201, proj, "New Project Created Successfully"));
});

const updateProject = asyncHandler(async (req, res) => {
    const { name, descp } = req.body;
    const { projectId } = req.params;

    const updatedProj = await Project.findByIdAndUpdate(
        projectId,
        { name, descp },
        { new: true },
    );

    if (!updatedProj) {
        throw new ApiError(404, "Project Not Found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, updatedProj, "Project Updated Successfully"),
        );
});

const deleteProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const delProj = await Project.findByIdAndDelete(projectId);

    if (!delProj) {
        throw new ApiError(404, "Project Not Found");
    }

    await ProjectMem.deleteMany({
        project: new mongoose.Types.ObjectId(projectId),
    });

    return res
        .status(200)
        .json(new ApiResponse(200, delProj, "Project Deleted Successfully"));
});

const addMembersToProject = asyncHandler(async (req, res) => {
    const { email, role } = req.body;
    const { projectId } = req.params;

    const user = await User.findOne({ email: email });

    if (!user) {
        throw new ApiError(404, "User does not exists");
    }

    await ProjectMem.findOneAndUpdate(
        {
            user: user._id,
            project: new mongoose.Types.ObjectId(projectId),
        },
        {
            role: role,
        },
        {
            upsert: true,
        },
    );

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                {},
                "Project member added (or updated if alr exists) successfully",
            ),
        );
});

const getProjectMembers = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);

    if (!project) {
        throw new ApiError(404, "Project not found");
    }

    const projectMembers = await ProjectMem.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId),
            },
        },
        {
            $lookup: {
                from: "users", // here i have to write the name of the mongodb collection and not the mongoose model name
                // our mongoose model name is User but mongodb collection name would automatically become users
                // so better while creating the mongoose model itself, also specify the collection name
                localField: "user",
                foreignField: "_id",
                as: "projectmember",
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            fullName: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                user: {
                    $arrayElemAt: ["$projectmember", 0],
                },
            },
        },
        {
            $project: {
                project: 1,
                user: 1,
                role: 1,
                createdAt: 1,
                updatedAt: 1,
                _id: 0,
            },
        },
    ]);

    return res
        .status(200)
        .json(new ApiResponse(200, projectMembers, "Project members fetched"));
});

const updateMemberRole = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params;
    const { newRole } = req.body;

    if (!AvailableUserRoles.includes(newRole)) {
        throw new ApiError(400, "Invalid Role");
    }

    let projectMember = await ProjectMem.findOne({
        project: new mongoose.Types.ObjectId(projectId),
        user: new mongoose.Types.ObjectId(userId),
    });

    if (!projectMember) {
        throw new ApiError(400, "Project member not found");
    }

    projectMember = await ProjectMem.findByIdAndUpdate(
        projectMember._id,
        {
            role: newRole,
        },
        { new: true },
    );

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                projectMember,
                "Project member role updated successfully",
            ),
        );
});

const deleteMember = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params;

    const delMem = await ProjectMem.findOneAndDelete({
        user: userId,
        project: projectId,
    });

    if (!delMem) {
        throw new ApiError(404, "Project member not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(200, delMem, "Project member removed successfully"),
        );
});

export {
    addMembersToProject,
    createProject,
    deleteMember,
    getProjects,
    getProjectById,
    getProjectMembers,
    updateProject,
    deleteProject,
    updateMemberRole,
};
