import fs from "fs";
import path from "path";
import multer from "multer";

const tempDir = path.resolve("public", "temp");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Ensure temp directory exists on ephemeral cloud hosts (e.g., Render) where empty dirs are not in Git.
        try {
            fs.mkdirSync(tempDir, { recursive: true });
            cb(null, tempDir);
        } catch (error) {
            cb(error);
        }
    },

    filename: function (req, file, cb) {
        // file ka naam kya hoga
        // Sanitize filename: replace spaces with underscores
        // cb(null, Date.now() + "-" + file.originalname);
        const sanitizedFileName = file.originalname.replace(/\s+/g, "_");
        cb(null, `${Date.now()}-${sanitizedFileName}`);
    },
});

const fileFilter = (req, file, cb) => {
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif", // optional — agar GIF support karna ho
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type. Only PDF, DOC, DOCX, and images (JPEG, PNG, WebP) are allowed."), false);
    }
};

export const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB max limit
    },
    fileFilter: fileFilter,
});
