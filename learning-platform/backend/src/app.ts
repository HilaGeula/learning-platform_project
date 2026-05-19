import express from "express";
import cors from "cors";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import promptRoutes from "./routes/prompt.routes";
import adminRoutes from "./routes/admin.routes";
import { swaggerSpec } from "./swagger";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.clientOrigin, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/prompts", promptRoutes);
  app.use("/api/admin", adminRoutes);

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get("/api/openapi.json", (_req, res) => res.json(swaggerSpec));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
