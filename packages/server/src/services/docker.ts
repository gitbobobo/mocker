import Docker from "dockerode";
import path from "node:path";

// 显式创建 Docker 客户端（由 index.ts 在 dotenv 之后调用 createDockerClient）
let docker: Docker;

export function initDockerClient(): void {
  docker = new Docker({
    socketPath: process.env.DOCKER_SOCKET || "/var/run/docker.sock",
  });
}

export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  status: "running" | "stopped" | "paused" | "unknown";
  ports: Record<string, string>;
  serverType: string;
  created: number;
}

export interface ServerTemplate {
  type: string;
  label: string;
  image: string;
  ports: Record<string, string>;
  env: Record<string, string>;
  musicMount: string;
}

/**
 * 容器状态映射表
 */
const DOCKER_STATE_MAP: Record<string, ContainerInfo["status"]> = {
  running: "running",
  paused: "paused",
  exited: "stopped",
  created: "stopped",
  dead: "stopped",
};

/**
 * 预定义的媒体服务器模板
 */
export const SERVER_TEMPLATES: Record<string, ServerTemplate> = {
  navidrome: {
    type: "navidrome",
    label: "Navidrome",
    image: "deluan/navidrome:latest",
    ports: { "4533/tcp": "4533" },
    env: {
      ND_SCANSCHEDULE: "1h",
      ND_LOGLEVEL: "info",
      ND_SESSIONTIMEOUT: "24h",
    },
    musicMount: "/music",
  },
  emby: {
    type: "emby",
    label: "Emby",
    image: "emby/embyserver:latest",
    ports: { "8096/tcp": "8096" },
    env: {},
    musicMount: "/media/music",
  },
  jellyfin: {
    type: "jellyfin",
    label: "Jellyfin",
    image: "jellyfin/jellyfin:latest",
    ports: { "8097/tcp": "8097" },
    env: {},
    musicMount: "/media/music",
  },
};

/**
 * 列出所有 mocker 管理的容器
 */
export async function listContainers(): Promise<ContainerInfo[]> {
  const containers = await docker.listContainers({ all: true, filters: { label: ["mocker.managed=true"] } });

  return containers.map((c) => {
    const serverType = c.Labels?.["mocker.server-type"] ?? "unknown";
    return {
      id: c.Id,
      name: c.Names[0]?.replace(/^\//, "") ?? "",
      image: c.Image,
      status: DOCKER_STATE_MAP[c.State] ?? "unknown",
      ports: Object.fromEntries(
        c.Ports.filter((p) => p.PublicPort).map((p) => [`${p.PrivatePort}/${p.Type}`, String(p.PublicPort)]),
      ),
      serverType,
      created: c.Created,
    };
  });
}

/**
 * 启动一个媒体服务器容器
 */
export async function startServer(
  templateType: string,
  options: { name?: string; portOverrides?: Record<string, string> } = {},
): Promise<ContainerInfo> {
  const template = SERVER_TEMPLATES[templateType];
  if (!template) {
    throw new Error(`未知的服务器类型: ${templateType}`);
  }

  const containerName = options.name ?? `mocker-${templateType}-${Date.now()}`;
  const musicDir = path.resolve(process.env.DATA_DIR ?? "./data/music");

  const portBindings: Record<string, Array<{ HostPort: string }>> = {};
  const exposedPorts: Record<string, object> = {};

  for (const [containerPort, hostPort] of Object.entries(options.portOverrides ?? template.ports)) {
    portBindings[containerPort] = [{ HostPort: hostPort }];
    exposedPorts[containerPort] = {};
  }

  const container = await docker.createContainer({
    name: containerName,
    Image: template.image,
    Labels: {
      "mocker.managed": "true",
      "mocker.server-type": templateType,
    },
    Env: Object.entries(template.env).map(([k, v]) => `${k}=${v}`),
    ExposedPorts: exposedPorts,
    HostConfig: {
      PortBindings: portBindings,
      Binds: [`${musicDir}:${template.musicMount}:ro`],
      AutoRemove: false,
    },
  });

  await container.start();

  // 启动后查询实际状态，与 listContainers 保持一致
  const info = await container.inspect();
  return {
    id: container.id,
    name: containerName,
    image: template.image,
    status: DOCKER_STATE_MAP[info.State.Status] ?? "unknown",
    ports: options.portOverrides ?? template.ports,
    serverType: templateType,
    created: Math.floor(Date.parse(info.Created) / 1000),
  };
}

/**
 * 停止容器
 */
export async function stopContainer(containerId: string): Promise<void> {
  const container = docker.getContainer(containerId);
  await container.stop();
}

/**
 * 重启容器
 */
export async function restartContainer(containerId: string): Promise<void> {
  const container = docker.getContainer(containerId);
  await container.restart();
}

/**
 * 删除容器（先尝试停止）
 */
export async function removeContainer(containerId: string): Promise<void> {
  const container = docker.getContainer(containerId);
  try {
    await container.stop();
  } catch (err) {
    // 忽略 "容器已停止" 的错误，其它错误向上抛出
    const msg = err instanceof Error ? err.message : "";
    if (!msg.includes("is not running") && !msg.includes("not found")) {
      throw err;
    }
  }
  await container.remove();
}

/**
 * 获取容器日志
 */
export async function getContainerLogs(containerId: string, tail = 100): Promise<string> {
  const container = docker.getContainer(containerId);
  const logs = await container.logs({ stdout: true, stderr: true, tail });
  return logs.toString("utf-8");
}

/**
 * 检查 Docker 是否可用
 */
export async function checkDockerAvailable(): Promise<boolean> {
  try {
    await docker.ping();
    return true;
  } catch {
    return false;
  }
}
