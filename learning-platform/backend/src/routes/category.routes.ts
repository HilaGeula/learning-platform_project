import { Router } from "express";
import { listCategories, listSubCategories } from "../controllers/category.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: List all categories
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     responses: { 200: { description: OK } }
 */
router.get("/", requireAuth, listCategories);

/**
 * @openapi
 * /api/categories/{categoryId}/sub-categories:
 *   get:
 *     summary: List sub-categories for a category
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     responses: { 200: { description: OK } }
 */
router.get("/:categoryId/sub-categories", requireAuth, listSubCategories);

export default router;
