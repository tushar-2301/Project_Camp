import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/database.js";

dotenv.config({
    path: "./.env",
});

const port = process.env.PORT || 3000;

connectDB()
    .then(() => {
        app.listen(port, () => {
            console.log(`Example app listening on "http://localhost:${port}"`);
        });
    })
    .catch((e) => {
        console.error("MongoDB connection failed (error from index.js)", e);
    });
