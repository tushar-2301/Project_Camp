import mongoose from "mongoose";

const connectDB = async function () {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("DB connected successfullyyy !!!");
    } catch (error) {
        console.error("DB connection failed :", error);
        process.exit(1);
    }
};

export default connectDB;
