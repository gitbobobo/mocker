import { Hono } from "hono";
import type { GeneratorConfig } from "../services/generator.js";

/**
 * 预设模板：快速生成不同规模的测试数据
 */
interface Preset {
  id: string;
  name: string;
  description: string;
  config: GeneratorConfig;
}

const currentYear = new Date().getFullYear().toString();

const PRESETS: Preset[] = [
  {
    id: "quick",
    name: "快速测试",
    description: "1 个艺术家，1 张专辑，3 首曲目，适合快速验证",
    config: {
      artistCount: 1,
      albumsPerArtist: 1,
      tracksPerAlbum: 3,
      durationSeconds: 5,
      genre: "Pop",
      year: currentYear,
      coverArtStyle: "solid",
    },
  },
  {
    id: "standard",
    name: "标准数据集",
    description: "3 个艺术家，每人 2 张专辑，每张 8 首曲目",
    config: {
      artistCount: 3,
      albumsPerArtist: 2,
      tracksPerAlbum: 8,
      durationSeconds: 10,
      genre: "Pop",
      year: currentYear,
      coverArtStyle: "gradient",
    },
  },
  {
    id: "large",
    name: "大型数据集",
    description: "10 个艺术家，每人 5 张专辑，每张 12 首曲目，用于性能测试",
    config: {
      artistCount: 10,
      albumsPerArtist: 5,
      tracksPerAlbum: 12,
      durationSeconds: 15,
      genre: "Rock",
      year: currentYear,
      coverArtStyle: "noise",
    },
  },
];

export const presetRoutes = new Hono();

// 获取所有预设
presetRoutes.get("/", (c) => {
  return c.json(PRESETS);
});

// 获取单个预设
presetRoutes.get("/:id", (c) => {
  const preset = PRESETS.find((p) => p.id === c.req.param("id"));
  if (!preset) {
    return c.json({ error: "预设不存在" }, 404);
  }
  return c.json(preset);
});
