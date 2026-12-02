import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { Article } from "../models/article.model.js";

const createCategory = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    if (!name?.trim()) {
        throw new ApiError(400, "Category name is required");
    }

    const existingCategory = await Category.findOne({ name: name.trim() });
    if (existingCategory) {
        throw new ApiError(409, "Category already exists");
    }

    const category = await Category.create({ name, description });

    res.status(201).json(new ApiResponse(201, category, "Category created successfully"));
});

const getAllCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

const getCategoryBySlug = asyncHandler(async (req, res) => {
    const { slug } = req.params;

    const category = await Category.findOne({ slug });

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    res.status(200).json(new ApiResponse(200, category, "Category fetched successfully"));
});

const updateCategory = asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const { name, description } = req.body;

    if (!name?.trim() && !description?.trim()) {
        throw new ApiError(400, "At least one field is required to update");
    }

    const category = await Category.findOne({ slug });

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    if (name) category.name = name;
    if (description) category.description = description;

    await category.save(); // pre save hook slug update karega

    res.status(200).json(new ApiResponse(200, category, "Category updated successfully"));
});


const deleteCategory = asyncHandler(async (req, res) => {
    const { slug } = req.params;

    const category = await Category.findOne({ slug });

    if (!category) {
        throw new ApiError(404, "Category not found");
    }

    const articleCount = await Article.countDocuments({ category: category._id });
    if (articleCount > 0) {
        throw new ApiError(400, `Cannot delete — ${articleCount} articles exist in this category`);
    }

    await Category.findByIdAndDelete(category._id);

    res.status(200).json(new ApiResponse(200, {}, "Category deleted successfully"));
});


export {
    createCategory,
    getAllCategories,
    getCategoryBySlug,
    updateCategory,
    deleteCategory
};