class ApiError extends Error {
    constructor(
        statusCode,
        msg = "Something just got choked up",
        errors = [],
        stack = "",
    ) {
        super(msg);
        this.statusCode = statusCode;
        this.data = null;
        this.msg = msg;
        this.success = false;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export { ApiError };
