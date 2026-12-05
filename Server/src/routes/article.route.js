import { Router } from "express";
import {
    createArticle,
    deleteArticle,
    getAllArticleAdmin,
    getArticleBySlug,
    getArticlesByCategory,
    getFeaturedArticles,
    getPublishedArticles,
    toggleFeatured,
    updateArticle,
    updateArticleStatus,
} from "../controllers/article.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Admin routes — specific routes pehle
router.route("/admin/all").get(verifyJWT, isAdmin, getAllArticleAdmin);
router.route("/").post(verifyJWT, isAdmin, upload.single("coverImage"), createArticle);
router.route("/:id").patch(verifyJWT, isAdmin, upload.single("coverImage"), updateArticle);
router.route("/:id/status").patch(verifyJWT, isAdmin, updateArticleStatus);
router.route("/:id/featured").patch(verifyJWT, isAdmin, toggleFeatured);
router.route("/:id").delete(verifyJWT, isAdmin, deleteArticle);

// Public routes
router.route("/").get(getPublishedArticles);
router.route("/featured").get(getFeaturedArticles);
router.route("/category/:slugOrId").get(getArticlesByCategory);
router.route("/:slug").get(getArticleBySlug); // hamesha last mein

export default router;