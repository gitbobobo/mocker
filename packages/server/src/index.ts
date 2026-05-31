import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 1. 先加载 .env（在所有其它 import 之前）
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

// 2. 再导入依赖 dotenv 的模块
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serveStatic } from "@hono/node-server/serve-static";
import { initDockerClient } from "./services/docker.js";
import { containerRoutes } from "./routes/containers.js";
import { generatorRoutes } from "./routes/generators.js";
import { presetRoutes } from "./routes/presets.js";

// 3. 显式初始化 Docker 客户端
initDockerClient();

const app = new Hono();

// 中间件
app.use("*", logger());
app.use(
  "*",
  cors({
    origin: "*", // 允许局域网访问
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);

// API 路由
app.route("/api/containers", containerRoutes);
app.route("/api/generators", generatorRoutes);
app.route("/api/presets", presetRoutes);

// 健康检查
app.get("/api/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 生产环境: 托管前端静态文件（开发时由 Vite dev server 代理）
if (process.env.NODE_ENV === "production") {
  app.use("/*", serveStatic({ root: path.resolve(__dirname, "../../web/dist") }));
}

const port = Number(process.env.PORT) || 7629;

console.log(`🚀 Mocker Server 启动于 http://localhost:${port}`);

serve({ fetch: app.fetch, port });
