import "dotenv/config";
import connectDB from "../db/index.js";
import { Article } from "../models/article.model.js";
import { User } from "../models/user.model.js";
import { ensureSecureCloudinaryUrl } from "../utils/cloudinary.js";

const CLOUDINARY_HTTP_REGEX = /^http:\/\/res\.cloudinary\.com\//i;

const upgradeCollectionUrls = async (Model, fieldName) => {
    const docs = await Model.find({ [fieldName]: CLOUDINARY_HTTP_REGEX })
        .select(`_id ${fieldName}`)
        .lean();

    if (!docs.length) {
        return 0;
    }

    const operations = docs.map((doc) => ({
        updateOne: {
            filter: { _id: doc._id },
            update: { $set: { [fieldName]: ensureSecureCloudinaryUrl(doc[fieldName]) } },
        },
    }));

    const result = await Model.bulkWrite(operations);
    return result.modifiedCount ?? docs.length;
};

const runMigration = async () => {
    try {
        await connectDB();

        const [articlesUpdated, usersUpdated] = await Promise.all([
            upgradeCollectionUrls(Article, "coverImage"),
            upgradeCollectionUrls(User, "avatar"),
        ]);

        console.log(
            `Cloudinary HTTPS migration complete: ${articlesUpdated} article(s), ${usersUpdated} user(s) updated.`
        );
        process.exit(0);
    } catch (error) {
        console.error("Cloudinary HTTPS migration failed:", error);
        process.exit(1);
    }
};

runMigration();
