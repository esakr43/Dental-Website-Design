import { mkdirSync } from "node:fs";
import path from "node:path";

/**
 * Where the clinic's data lives: the database file and every uploaded photo and video.
 * On Hostinger each deploy replaces the app folder, so DATA_DIR must point to a folder outside
 * it (e.g. /home/<user>/gemstones-data); locally it defaults to ./data.
 */
export const dataDir = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
export const databaseFile = path.join(dataDir, "gemstones.db");
export const mediaDir = path.join(dataDir, "media");

mkdirSync(mediaDir, { recursive: true });
