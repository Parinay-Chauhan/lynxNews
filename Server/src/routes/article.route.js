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
    updateArticleStatus
} from "../controllers/article.controller";
import { verifyJWT, isAdmin } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";



const router = Router();


router.route("/", getPublishedArticles);
router.route("/featured", getFeaturedArticles);
router.route("/category/:slugOrOd", getArticlesByCategory);

// Admin routes 
router.get("/admin/all", verifyJWT, isAdmin, getAllArticleAdmin);
router.post("/", verifyJWT, isAdmin, upload.single("coverImage"), createArticle);
router.patch("/:id", verifyJWT, isAdmin, upload.single("coverImage"), updateArticle);
router.patch("/:id/status", verifyJWT, isAdmin, updateArticleStatus);
router.patch("/:id/featured", verifyJWT, isAdmin, toggleFeatured);
router.delete("/:id", verifyJWT, isAdmin, deleteArticle);

// Public single article detail route
router.get("/:slug", getArticleBySlug);


export default router;