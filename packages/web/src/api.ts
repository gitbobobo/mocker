const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `请求失败: ${res.status}`);
  }
  return res.json();
}

// --- Docker 容器 ---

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

export const api = {
  // Docker 状态
  getDockerStatus: () => request<{ available: boolean }>("/containers/docker-status"),

  // 模板
  getTemplates: () => request<ServerTemplate[]>("/containers/templates"),

  // 容器列表
  getContainers: () => request<ContainerInfo[]>("/containers"),

  // 启动容器
  startContainer: (data: { templateType: string; name?: string; portOverrides?: Record<string, string> }) =>
    request<ContainerInfo>("/containers", { method: "POST", body: JSON.stringify(data) }),

  // 停止容器
  stopContainer: (id: string) =>
    request<{ success: boolean }>(`/containers/${id}/stop`, { method: "POST" }),

  // 重启容器
  restartContainer: (id: string) =>
    request<{ success: boolean }>(`/containers/${id}/restart`, { method: "POST" }),

  // 删除容器
  removeContainer: (id: string) =>
    request<{ success: boolean }>(`/containers/${id}`, { method: "DELETE" }),

  // 容器日志
  getContainerLogs: (id: string, tail?: number) =>
    request<{ logs: string }>(`/containers/${id}/logs?tail=${tail ?? 100}`),

  // 音乐库统计
  getLibraryStats: () =>
    request<{ artists: number; albums: number; tracks: number; totalSize: number }>("/generators/stats"),

  // 生成音乐库
  generateLibrary: (config: GeneratorConfig) =>
    request<GenerationResult>("/generators/generate", { method: "POST", body: JSON.stringify(config) }),

  // 清除音乐库
  clearLibrary: () =>
    request<{ success: boolean }>("/generators/clear", { method: "DELETE" }),

  // 预设列表
  getPresets: () => request<Preset[]>("/presets"),

  // 单个预设
  getPreset: (id: string) => request<Preset>(`/presets/${id}`),
};

// --- 类型 ---

export interface GeneratorConfig {
  artistCount: number;
  albumsPerArtist: number;
  tracksPerAlbum: number;
  durationSeconds: number;
  genre: string;
  year: string;
  coverArtStyle: "gradient" | "solid" | "noise";
}

export interface GenerationResult {
  artists: number;
  albums: number;
  tracks: number;
  outputPath: string;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  config: GeneratorConfig;
}
