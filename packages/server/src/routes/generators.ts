import { Hono } from "hono";
import { generateMusicLibrary, clearMusicLibrary, getMusicLibraryStats } from "../services/generator.js";
import type { GeneratorConfig } from "../services/generator.js";

const DEFAULT_CONFIG: GeneratorConfig = {
  artistCount: 2,
  albumsPerArtist: 2,
  tracksPerAlbum: 5,
  durationSeconds: 10,
  genre: "Pop",
  year: new Date().getFullYear().toString(),
  coverArtStyle: "gradient",
};

export const generatorRoutes = new Hono();

// 获取当前音乐库统计
generatorRoutes.get("/stats", (c) => {
  const stats = getMusicLibraryStats();
  return c.json(stats);
});

// 生成测试音乐库
generatorRoutes.post("/generate", async (c) => {
  const config: Partial<GeneratorConfig> = await c.req.json();

  const fullConfig: GeneratorConfig = {
    artistCount: config.artistCount ?? DEFAULT_CONFIG.artistCount,
    albumsPerArtist: config.albumsPerArtist ?? DEFAULT_CONFIG.albumsPerArtist,
    tracksPerAlbum: config.tracksPerAlbum ?? DEFAULT_CONFIG.tracksPerAlbum,
    durationSeconds: config.durationSeconds ?? DEFAULT_CONFIG.durationSeconds,
    genre: config.genre ?? DEFAULT_CONFIG.genre,
    year: config.year ?? DEFAULT_CONFIG.year,
    coverArtStyle: config.coverArtStyle ?? DEFAULT_CONFIG.coverArtStyle,
  };

  try {
    const result = await generateMusicLibrary(fullConfig);
    return c.json(result, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : "生成失败";
    return c.json({ error: message }, 500);
  }
});

// 清除所有测试数据
generatorRoutes.delete("/clear", (c) => {
  clearMusicLibrary();
  return c.json({ success: true });
});
