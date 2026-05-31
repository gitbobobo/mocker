import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import NodeID3 from "node-id3";

export interface TrackMetadata {
  title: string;
  artist: string;
  album: string;
  year?: string;
  genre?: string;
  trackNumber?: number;
  totalTracks?: number;
  coverArtPath?: string;
}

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

// 示例名称数据
const ARTIST_NAMES = [
  "夜空漫步", "Echo Valley", "水晶乐团", "Neon Pulse",
  "青山竹韵", "Solar Drift", "星际旅客", "Wave Theory",
  "月光序曲", "Coral Sound", "云端交响", "Pixel Jazz",
  "晨曦乐团", "Deep Current", "银河编年", "Ruby Beats",
];

const ALBUM_ADJECTIVES = ["永恒的", "Infinite", "蓝色的", "Digital", "沉默的", "Crystal", "流动的", "Neon"];
const ALBUM_NOUNS = ["回忆", "Horizon", "旅程", "Waves", "梦境", "Echoes", "花园", "Pulse"];

const GENRES = ["Pop", "Rock", "Jazz", "Electronic", "Classical", "R&B", "Hip-Hop", "Folk"];

/**
 * 生成测试音乐库
 */
export async function generateMusicLibrary(config: GeneratorConfig): Promise<GenerationResult> {
  const baseDir = path.resolve(process.env.DATA_DIR ?? "./data/music");
  fs.mkdirSync(baseDir, { recursive: true });

  let totalTracks = 0;

  for (let a = 0; a < config.artistCount; a++) {
    const artistName = pickRandom(ARTIST_NAMES) + ` ${a + 1}`;
    const artistDir = path.join(baseDir, sanitizeName(artistName));

    for (let al = 0; al < config.albumsPerArtist; al++) {
      const albumName = `${pickRandom(ALBUM_ADJECTIVES)} ${pickRandom(ALBUM_NOUNS)} ${al + 1}`;
      const albumDir = path.join(artistDir, sanitizeName(albumName));
      fs.mkdirSync(albumDir, { recursive: true });

      // 生成封面
      const coverPath = path.join(albumDir, "cover.jpg");
      generateCoverArt(coverPath, config.coverArtStyle);

      for (let t = 0; t < config.tracksPerAlbum; t++) {
        const trackTitle = `Track ${String(t + 1).padStart(2, "0")} - ${albumName}`;
        const trackPath = path.join(albumDir, `${String(t + 1).padStart(2, "0")} - ${sanitizeName(trackTitle)}.mp3`);

        // 用 FFmpeg 生成静音 MP3
        generateAudio(trackPath, config.durationSeconds);

        // 写入 ID3 标签
        const tags: TrackMetadata = {
          title: trackTitle,
          artist: artistName,
          album: albumName,
          year: config.year,
          genre: config.genre || pickRandom(GENRES),
          trackNumber: t + 1,
          totalTracks: config.tracksPerAlbum,
          coverArtPath: coverPath,
        };
        writeMetadata(trackPath, tags);
        totalTracks++;
      }
    }
  }

  return {
    artists: config.artistCount,
    albums: config.artistCount * config.albumsPerArtist,
    tracks: totalTracks,
    outputPath: baseDir,
  };
}

/**
 * 用 FFmpeg 生成测试音频
 */
function generateAudio(outputPath: string, durationSeconds: number): void {
  const freq = 200 + Math.floor(Math.random() * 600);
  execSync(
    `ffmpeg -y -f lavfi -i "sine=frequency=${freq}:duration=${durationSeconds}" ` +
      `-b:a 128k -metadata title="" "${outputPath}" 2>/dev/null`,
  );
}

/**
 * 生成简单的封面图片（用 FFmpeg）
 */
function generateCoverArt(outputPath: string, style: string): void {
  const size = 300;
  const r = Math.floor(Math.random() * 200);
  const g = Math.floor(Math.random() * 200);
  const b = Math.floor(Math.random() * 200);

  let filter: string;
  switch (style) {
    case "gradient":
      filter = `gradients=s=${size}x${size}:c0=0x${hex(r, g, b)}:c1=0x${hex(b, r, g)}:duration=0.1:rate=1`;
      break;
    case "noise":
      filter = `nullsrc=s=${size}x${size}:rate=1,geq=random(1)*255:128:128`;
      break;
    default:
      filter = `color=c=0x${hex(r, g, b)}:s=${size}x${size}:d=0.04`;
  }

  execSync(`ffmpeg -y -f lavfi -i "${filter}" -frames:v 1 "${outputPath}" 2>/dev/null`);
}

/**
 * 写入 ID3 元数据
 */
function writeMetadata(filePath: string, meta: TrackMetadata): void {
  const tags: NodeID3.Tags = {
    title: meta.title,
    artist: meta.artist,
    album: meta.album,
    year: meta.year,
    genre: meta.genre,
    trackNumber: meta.trackNumber ? `${meta.trackNumber}/${meta.totalTracks ?? ""}` : undefined,
  };

  if (meta.coverArtPath && fs.existsSync(meta.coverArtPath)) {
    tags.image = {
      mime: "image/jpeg",
      type: { id: 3, name: "Cover (front)" },
      description: "Cover",
      imageBuffer: fs.readFileSync(meta.coverArtPath),
    };
  }

  NodeID3.write(tags, filePath);
}

/**
 * 清除所有生成的测试数据
 */
export function clearMusicLibrary(): void {
  const baseDir = path.resolve(process.env.DATA_DIR ?? "./data/music");
  if (fs.existsSync(baseDir)) {
    fs.rmSync(baseDir, { recursive: true, force: true });
  }
}

/**
 * 获取当前音乐库统计信息
 */
export function getMusicLibraryStats(): { artists: number; albums: number; tracks: number; totalSize: number } {
  const baseDir = path.resolve(process.env.DATA_DIR ?? "./data/music");
  if (!fs.existsSync(baseDir)) {
    return { artists: 0, albums: 0, tracks: 0, totalSize: 0 };
  }

  let tracks = 0;
  let albums = 0;
  let totalSize = 0;

  const artists = fs.readdirSync(baseDir).filter((f) => fs.statSync(path.join(baseDir, f)).isDirectory());

  for (const artist of artists) {
    const artistDir = path.join(baseDir, artist);
    const albumDirs = fs.readdirSync(artistDir).filter((f) => fs.statSync(path.join(artistDir, f)).isDirectory());
    albums += albumDirs.length;

    for (const album of albumDirs) {
      const albumDir = path.join(artistDir, album);
      const files = fs.readdirSync(albumDir);
      const mp3Files = files.filter((f) => f.endsWith(".mp3"));
      tracks += mp3Files.length;

      for (const file of files) {
        totalSize += fs.statSync(path.join(albumDir, file)).size;
      }
    }
  }

  return { artists: artists.length, albums, tracks, totalSize };
}

// --- 工具函数 ---

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sanitizeName(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, "_").trim();
}

function hex(r: number, g: number, b: number): string {
  return [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
