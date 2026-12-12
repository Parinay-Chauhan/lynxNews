import multer from "multer";

// Stream uploads in memory to avoid slow disk I/O and missing temp dirs on ephemeral hosts.
const storage = multer.memoryStorage();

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
