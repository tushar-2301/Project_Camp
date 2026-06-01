class ApiResponse {
    constructor(statusCode, data, msg = "SUCCESS") {
        this.statusCode = statusCode;
        this.data = data;
        this.msg = msg;
    }
}

export { ApiResponse };
