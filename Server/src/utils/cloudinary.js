import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

/** Upgrades legacy insecure Cloudinary HTTP URLs to HTTPS to prevent mixed-content warnings. */
const ensureSecureCloudinaryUrl = (url) => {
    if (typeof url !== "string") return url;
    return url.trim().replace(/^http:\/\/res\.cloudinary\.com\//i, "https://res.cloudinary.com/");
};

/** Extracts the HTTPS delivery URL from a Cloudinary upload response. */
const getSecureCloudinaryUrl = (uploadResponse) => {
    if (!uploadResponse) return null;
    return uploadResponse.secure_url || ensureSecureCloudinaryUrl(uploadResponse.url) || null;
};

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            use_filename: true,
        });

        fs.unlinkSync(localFilePath);
        return response;

    } catch (error) {
        console.error("Cloudinary upload error:", error?.message);
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return null;
    }
};

const deleteFromCloudinary = async (publicId, resourceType = "image") => {
    try {
        if (!publicId) return null;

        const response = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType,
        });

        return response;

    } catch (error) {
        console.error("Cloudinary delete error:", error?.message);
        return null;
    }
};

export {
    uploadOnCloudinary,
    deleteFromCloudinary,
    ensureSecureCloudinaryUrl,
    getSecureCloudinaryUrl,
};