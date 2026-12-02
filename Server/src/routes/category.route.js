import { Router } from 'express';
import { createCategory, deleteCategory, getAllCategories, getCategoryBySlug, updateCategory } from '../controllers/category.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { isAdmin } from '../middlewares/admin.middleware.js';


const router = Router();


// public routes
router.route('/').get(getAllCategories);
router.route('/:slug').get(getCategoryBySlug);


// admin only routes
router.route('/').post(verifyJWT, isAdmin, createCategory);
router.route('/:slug').patch(verifyJWT, isAdmin, updateCategory);
router.route('/:slug').delete(verifyJWT, isAdmin, deleteCategory);




export default router;