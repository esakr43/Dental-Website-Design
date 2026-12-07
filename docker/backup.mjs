// Backups into ./backups on the host (runs in its own container from the app image):
//   db_<date>.sqlite  a consistent copy of the database, kept for KEEP_DAYS days
//   media/            every uploaded photo and video (new files are added, nothing is removed)
// Checks every hour and backs up whenever the newest copy is over a day old, so frequent
// restarts (power cuts) never skip a day. Copy the folder to an external drive from time to time.
import { createClient } from "@libsql/client";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import path from "node:path";

const dataDir = process.env.DATA_DIR || "/app/data";
const out = "/backups";
const keepDays = Number(process.env.KEEP_DAYS || 14);
const hour = 60 * 60 * 1000;
mkdirSync(path.join(out, "media"), { recursive: true });

function newestAge() {
  const dumps = readdirSync(out).filter((f) => f.startsWith("db_") && f.endsWith(".sqlite"));
  if (dumps.length === 0) return Infinity;
  return Math.min(...dumps.map((f) => Date.now() - statSync(path.join(out, f)).mtimeMs));
}

function copyNew(from, to) {
  if (!existsSync(from)) return;
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(dst, { recursive: true });
      copyNew(src, dst);
    } else if (!existsSync(dst)) copyFileSync(src, dst);
  }
}

async function backup() {
  const stamp = new Date()
    .toISOString()
    .slice(0, 16)
    .replace(/[-:T]/g, (c) => (c === "T" ? "_" : c === ":" ? "" : "-"));
  const file = path.join(out, `db_${stamp}.sqlite`);
  const db = createClient({ url: `file:${path.join(dataDir, "gemstones.db")}` });
  try {
    await db.execute({ sql: "VACUUM INTO ?", args: [file] });
    console.log(`[backup] database saved: ${path.basename(file)}`);
  } catch (error) {
    console.error(`[backup] database backup FAILED: ${error.message}`);
    return;
  } finally {
    db.close();
  }
  copyNew(path.join(dataDir, "media"), path.join(out, "media"));
  console.log("[backup] photos and videos synced");
  for (const f of readdirSync(out)) {
    if (f.startsWith("db_") && Date.now() - statSync(path.join(out, f)).mtimeMs > keepDays * 24 * hour) {
      unlinkSync(path.join(out, f));
    }
  }
}

await new Promise((r) => setTimeout(r, Number(process.env.BACKUP_START_DELAY || 600) * 1000));
for (;;) {
  if (newestAge() > 24 * hour) await backup();
  await new Promise((r) => setTimeout(r, hour));
}
