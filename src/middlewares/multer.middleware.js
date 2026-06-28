import multer from "multer";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, `./public/${req.user._id}/images`); // check afterwards if this passses through the verifyJWT
    },
    filename: function (req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});

export const upload = multer({
    storage: storage,   // short me bas storage bhi likh sakta tha 
    limits: {
        fileSize: 1 * 1000 * 1000,
    },
});
