import { Router } from "express";
import { createPrompt, createPromptSchema, myHistory } from "../controllers/prompt.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";

const router = Router();

/**
 * @openapi
 * /api/prompts:
 *   post:
 *     summary: Submit a prompt and receive an AI-generated lesson
 *     tags: [Prompts]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [category_id, sub_category_id, prompt]
 *             properties:
 *               category_id: { type: string }
 *               sub_category_id: { type: string }
 *               prompt: { type: string }
 *     responses: { 201: { description: Created } }
 */
router.post("/", requireAuth, validate(createPromptSchema), createPrompt);

/**
 * @openapi
 * /api/prompts/me:
 *   get:
 *     summary: Current user's learning history
 *     tags: [Prompts]
 *     security: [{ bearerAuth: [] }]
 *     responses: { 200: { description: OK } }
 */
router.get("/me", requireAuth, myHistory);

export default router;
