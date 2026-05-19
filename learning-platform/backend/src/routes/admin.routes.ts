import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  listAllPrompts,
  listPromptsQuery,
  listUsers,
  listUsersQuery,
  updateUserRole,
} from "../controllers/admin.controller";

const router = Router();

router.use(requireAuth, requireAdmin);

/**
 * @openapi
 * /api/admin/users:
 *   get:
 *     summary: List users (admin) — paginated, searchable
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses: { 200: { description: OK } }
 */
router.get("/users", validate(listUsersQuery, "query"), listUsers);

router.patch("/users/:userId/role", updateUserRole);

/**
 * @openapi
 * /api/admin/prompts:
 *   get:
 *     summary: List all prompts (admin) — paginated + filter by user/category
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: user_id
 *         schema: { type: string }
 *       - in: query
 *         name: category_id
 *         schema: { type: string }
 *     responses: { 200: { description: OK } }
 */
router.get("/prompts", validate(listPromptsQuery, "query"), listAllPrompts);

export default router;
