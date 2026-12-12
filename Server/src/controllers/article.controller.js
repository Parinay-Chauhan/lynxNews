import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Article } from "../models/article.model.js";
import { Category } from "../models/category.model.js";
import {
    deleteFromCloudinary,
    ensureSecureCloudinaryUrl,
    getSecureCloudinaryUrl,
    uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { VALID_STATUSES, CREATE_ALLOWED_STATUSES, normalizeTags, parseBoolean } from "../utils/Helpers.js";
import mongoose from "mongoose";

/** Ensures coverImage URLs in API responses use HTTPS even for legacy DB documents. */
const withSecureArticleMedia = (articleOrList) => {
    if (Array.isArray(articleOrList)) {
        return articleOrList.map((item) => withSecureArticleMedia(item));
    }
    if (!articleOrList || typeof articleOrList !== "object") {
        return articleOrList;
    }
    const obj = typeof articleOrList.toObject === "function"
        ? articleOrList.toObject()
        : { ...articleOrList };
    if (obj.coverImage) {
        obj.coverImage = ensureSecureCloudinaryUrl(obj.coverImage);
    }
    return obj;
};


const createArticle = asyncHandler(async (req, res) => {
    const {
        title,
        summary,
        content,
        categoryId,
        category,
        tags,
        status = "draft",
        isFeatured,
    } = req.body;

    const resolvedCategoryId = categoryId || category;

    if (!title?.trim() || !summary?.trim() || !content?.trim() || !resolvedCategoryId) {
        throw new ApiError(400, "title, summary, content, and category are required");
    }

    if (!mongoose.Types.ObjectId.isValid(resolvedCategoryId)) {
        throw new ApiError(400, "Invalid category ID");
    }

    if (!CREATE_ALLOWED_STATUSES.includes(status)) {
        throw new ApiError(400, "New article can only be draft or published");
    }

    const categoryDoc = await Category.findById(resolvedCategoryId).select("_id");
    if (!categoryDoc) {
        throw new ApiError(404, "Category not found");
    }

    // Multer diskStorage (req.file.path) ya memoryStorage (req.file.buffer) dono ke hisaab se adjust kar sakte ho
    const localFilePath = req.file?.path;
    if (!localFilePath) {
        throw new ApiError(400, "Cover image is required");
    }

    const uploadedImage = await uploadOnCloudinary(localFilePath);
    const coverImageUrl = getSecureCloudinaryUrl(uploadedImage);
    if (!coverImageUrl) {
        throw new ApiError(500, "Failed to upload cover image");
    }

    const publishedAt = status === "published" ? new Date() : null;

    const article = await Article.create({
        title: title.trim(),
        summary: summary.trim(),
        content,
        coverImage: coverImageUrl,
        coverImagePublicId: uploadedImage.public_id,
        category: categoryDoc._id,
        author: req.user._id,
        tags: normalizeTags(tags),
        status,
        isFeatured: parseBoolean(isFeatured, false),
        publishedAt,
    });

    const populatedArticle = await Article.findById(article._id)
        .populate("category", "name slug")
        .populate("author", "fullName email");

    return res
        .status(201)
        .json(new ApiResponse(201, populatedArticle, "Article created successfully"));
});

const getAllArticleAdmin = asyncHandler(async (req, res) => {
    const { status, category, search, page = 1, limit = 15 } = req.query;
    const filter = {};

    if (status) {
        if (!VALID_STATUSES.includes(status)) {
            throw new ApiError(400, "Invalid status. Allowed: draft, published, archived");

        }
        filter.status = status;
    }

    if (category) {
        if (!mongoose.Types.ObjectId.isValid(category)) {
            throw new ApiError(400, "Invalid category ID");
        }
        filter.category = category;
    }

    if (search?.trim()) {
        filter.$or = [
            { title: { $regex: search.trim(), $options: "i" } },
            { tags: { $in: [search.trim().toLowerCase()] } },
        ];
        // filter.title = { $regex: search.trim(), $options: "i" };
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 15, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [articles, total] = await Promise.all([
        Article.find(filter).populate("category", "name slug")
            .populate("author", "fullName email")
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Article.countDocuments(filter),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                articles: withSecureArticleMedia(articles),
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total / limitNum),
                },
            },
            "Articles fetched for admin successfully"
        )
    )

})

const getPublishedArticles = asyncHandler(async (req, res) => {
    const { page = 1, limit = 12, search } = req.query;

    const filter = {
        status: "published",
    };

    if (search?.trim()) {
        const keyword = search.trim();
        filter.$or = [
            { title: { $regex: keyword, $options: "i" } },
            { summary: { $regex: keyword, $options: "i" } },
        ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const [articles, total] = await Promise.all([
        Article.find(filter).select("title slug summary coverImage category author tags isFeatured publishedAt")
            .populate("category", "name slug")
            .populate("author", "fullName")
            .sort({ publishedAt: -1, createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Article.countDocuments(filter),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                articles: withSecureArticleMedia(articles),
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total / limitNum),
                },
            },
            "Published articles fetched successfully"
        )
    );
});

const getFeaturedArticles = asyncHandler(async (req, res) => {
    const limitNum = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);

    const filter = {
        status: "published",
        isFeatured: true,
    };

    const articles = await Article.find(filter)
        .select("title slug summary coverImage category author tags isFeatured publishedAt")
        .populate("category", "name slug")
        .populate("author", "fullName")
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(limitNum)
        .lean();

    return res
        .status(200)
        .json(new ApiResponse(200, withSecureArticleMedia(articles), "Featured articles fetched successfully"));

})

const getArticlesByCategory = asyncHandler(async (req, res) => {
    const { slugOrId } = req.params;
    const { page = 1, limit = 12 } = req.query;

    if (!slugOrId) {
        throw new ApiError(400, " Category slug or Id is required");
    }

    const trimmedParam = slugOrId.trim();
    const categoryQuery = [{ slug: trimmedParam.toLowerCase() }];

    if (mongoose.Types.ObjectId.isValid(trimmedParam)) {
        categoryQuery.push({ _id: trimmedParam });

    }

    const categoryDoc = await Category.findOne({ $or: categoryQuery })
        .select("_id name slug description")
        .lean();

    if (!categoryDoc) {
        throw new ApiError(404, "Category not found");
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);
    const skip = (pageNum - 1) * limitNum;

    const filter = {
        category: categoryDoc._id,
        status: "published",
    };

    const [articles, total] = await Promise.all([
        Article.find(filter)
            .select("title slug summary coverImage category author tags isFeatured publishedAt")
            .populate("category", "name slug")
            .populate("author", "fullName")
            .sort({ publishedAt: -1, createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean(),
        Article.countDocuments(filter),
    ]);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                category: categoryDoc,
                articles: withSecureArticleMedia(articles),
                pagination: {
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total / limitNum),
                },
            },
            "Articles by category fetched successfully"
        )
    );

});

const getArticleBySlug = asyncHandler(async (req, res) => {
    // console.log("slug received:", req.params.slug); 
    const { slug } = req.params;

    if (!slug?.trim()) {
        throw new ApiError(400, "Article slug is required");
    }

    const normalizedSlug = slug.trim().toLowerCase();

    const article = await Article.findOneAndUpdate(
        {
            slug: normalizedSlug,
            status: "published",
        },
        {
            $inc: { views: 1 },

        },
        { returnDocument: "after" }
    )
        .populate("category", "name slug")
        .populate("author", "fullName")
        .lean();

    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    return res
        .status(200)
        .json(new ApiResponse(200, withSecureArticleMedia(article), "Article fetched successfully"))
});

const updateArticle = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid article ID");
    }

    const article = await Article.findById(id);
    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    const {
        title,
        summary,
        content,
        categoryId,
        category,
        tags,
        status,
        isFeatured
    } = req.body;

    const resolvedCategoryId = categoryId || category;

    if (typeof title === "string" && title.trim()) {
        article.title = title.trim();
    }

    if (typeof summary === "string" && summary.trim()) {
        article.summary = summary.trim();
    }

    if (typeof content === "string" && content.trim()) {
        article.content = content;
    }

    if (resolvedCategoryId) {
        if (!mongoose.Types.ObjectId.isValid(resolvedCategoryId)) {
            throw new ApiError(400, "Invalid category ID");
        }

        const categoryDoc = await Category.findById(resolvedCategoryId).select("_id");
        if (!categoryDoc) {
            throw new ApiError(404, "Category not found");
        }
        article.category = categoryDoc._id;
    }

    if (typeof tags !== "undefined") {
        article.tags = normalizeTags(tags);
    }

    if (typeof isFeatured !== "undefined") {
        article.isFeatured = parseBoolean(isFeatured, article.isFeatured);
    }
    if (status) {
        if (!VALID_STATUSES.includes(status)) {
            throw new ApiError(400, "Invalid status. Allowed: draft, published, archived");
        }
        article.status = status;

        if (status === "published" && !article.publishedAt) {
            article.publishedAt = new Date();
        }
    }

    const localFilePath = req.file?.path;
    if (localFilePath) {
        const uploadedImage = await uploadOnCloudinary(localFilePath);
        const coverImageUrl = getSecureCloudinaryUrl(uploadedImage);
        if (!coverImageUrl) {
            throw new ApiError(500, "Failed to upload cover image");
        }

        const oldPublicId = article.coverImagePublicId;
        article.coverImage = coverImageUrl;
        article.coverImagePublicId = uploadedImage.public_id;

        if (oldPublicId) {
            await deleteFromCloudinary(oldPublicId);
        }
    }
    await article.save();

    const updatedArticle = await Article.findById(article._id)
        .populate("category", "name slug")
        .populate("author", "fullName email");

    return res
        .status(200)
        .json(new ApiResponse(200, updatedArticle, "Article updated successfully"));
});

const updateArticleStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;


    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid article ID");
    }

    if (!status || !VALID_STATUSES.includes(status)) {
        throw new ApiError(400, "Invalid status. Allowed: draft, published, archived")
    };

    const article = await Article.findById(id);
    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    article.status = status;

    if (status === "published" && !article.publishedAt) {
        article.publishedAt = new Date();
    }

    await article.save();

    const updateArticle = await Article.findById(article._id)
        .populate("category", "name slug")
        .populate("author", "fullName email");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200, updateArticle,
                `Article status updated to '${status}'`
            )

        );
});

const toggleFeatured = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid article ID");
    }

    const article = await Article.findById(id);
    if (!article) {
        throw new ApiError(404, "Article not found");
    }

    if (typeof req.body?.isFeatured !== "undefined") {
        article.isFeatured = parseBoolean(req.body.isFeatured, !article.isFeatured);
    } else {
        article.isFeatured = !article.isFeatured;
    }

    await article.save();

    const updatedArticle = await Article.findById(article._id)
        .populate("category", "name slug")
        .populate("author", "fullName email");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                updatedArticle,
                `Article featured status updated to ${article.isFeatured}`
            )
        )
});

const deleteArticle = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid article ID");
    }

    const article = await Article.findById(id);
    if (!article) {
        throw new ApiError(404, "Article not found");

    }

    if (article.coverImagePublicId) {
        await deleteFromCloudinary(article.coverImagePublicId);
    }

    await article.deleteOne();

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { _id: article._id },
                "Article deleted successfully"
            )
        );
});

export {
    createArticle,
    getAllArticleAdmin,
    getPublishedArticles,
    getFeaturedArticles,
    getArticlesByCategory,
    getArticleBySlug,
    updateArticle,
    updateArticleStatus,
    toggleFeatured,
    deleteArticle
};
