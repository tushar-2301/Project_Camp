import { validationResult } from "express-validator";
import { ApiError } from "../utils/api_error.js";

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    console.log(errors);
    if (errors.isEmpty()) {
        return next();
    }
    const extractedErrors = [];
    errors.array().map((error) => {
        extractedErrors.push({ [error.path]: error.msg });
    });

    throw new ApiError(
        422,
        "Recieved data is not valid acc to the validator function",
        extractedErrors,
    );
};
