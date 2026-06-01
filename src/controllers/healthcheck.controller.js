import { ApiResponse } from "../utils/api_response.js";
import { asyncHandler } from "../utils/async_handler.js";

// const healthCheck = (req, res, next) => {
//     try {
//         res.status(200).json(
//             new ApiResponse(200, { message: "Server is running" }),
//         );
//     } catch (error) {
//         next(error);
//     }
// };

const healthCheck = asyncHandler(async (req, res) => {
    res.status(200).json(
        new ApiResponse(200, { message: "Server is heherunning" }),
    );
});

export { healthCheck };
