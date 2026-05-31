import { Hono } from "hono";
import {
  listContainers,
  startServer,
  stopContainer,
  restartContainer,
  removeContainer,
  getContainerLogs,
  checkDockerAvailable,
  SERVER_TEMPLATES,
} from "../services/docker.js";

export const containerRoutes = new Hono();

// 统一错误处理包装
function handleAction(c: import("hono").Context, action: string, fn: () => Promise<unknown>) {
  return fn().catch((err) => {
    const message = err instanceof Error ? err.message : `${action}失败`;
    return c.json({ error: message }, 500);
  });
}

// 检查 Docker 状态
containerRoutes.get("/docker-status", async (c) => {
  const available = await checkDockerAvailable();
  return c.json({ available });
});

// 获取可用的服务器模板列表
containerRoutes.get("/templates", (c) => {
  return c.json(Object.values(SERVER_TEMPLATES));
});

// 列出所有容器
containerRoutes.get("/", async (c) => {
  const containers = await listContainers();
  return c.json(containers);
});

// 启动新容器
containerRoutes.post("/", async (c) => {
  const body = await c.req.json<{
    templateType: string;
    name?: string;
    portOverrides?: Record<string, string>;
  }>();

  if (!body.templateType) {
    return c.json({ error: "templateType 是必填字段" }, 400);
  }

  return handleAction(c, "启动容器", async () => {
    const container = await startServer(body.templateType, {
      name: body.name,
      portOverrides: body.portOverrides,
    });
    return c.json(container, 201);
  });
});

// 停止容器
containerRoutes.post("/:id/stop", async (c) => {
  const id = c.req.param("id");
  return handleAction(c, "停止容器", async () => {
    await stopContainer(id);
    return c.json({ success: true });
  });
});

// 重启容器
containerRoutes.post("/:id/restart", async (c) => {
  const id = c.req.param("id");
  return handleAction(c, "重启容器", async () => {
    await restartContainer(id);
    return c.json({ success: true });
  });
});

// 删除容器
containerRoutes.delete("/:id", async (c) => {
  const id = c.req.param("id");
  return handleAction(c, "删除容器", async () => {
    await removeContainer(id);
    return c.json({ success: true });
  });
});

// 获取容器日志
containerRoutes.get("/:id/logs", async (c) => {
  const id = c.req.param("id");
  const tail = Number(c.req.query("tail")) || 100;
  return handleAction(c, "获取日志", async () => {
    const logs = await getContainerLogs(id, tail);
    return c.json({ logs });
  });
});
