// Re-checks that every approved YouTube video from the last week onward can still be embedded.
// Runs weekly on GitHub (.github/workflows/video-check.yml); GitHub emails the owner when it fails.
//   node tools/check-videos.mjs           videos for days from a week ago onward
//   node tools/check-videos.mjs --all     every approved video
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "content/season");
const from = process.argv.includes("--all") ? "" : new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);

const videos = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")))
  for (const q of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")))
    if (q.date >= from) for (const m of q.media || []) if (m.type === "youtube") videos.push({ date: q.date, id: m.id, title: m.title });

const broken = [], unsure = [];
for (const v of videos.sort((a, b) => (a.date < b.date ? -1 : 1))) {
  let status = 0;
  for (let attempt = 0; attempt < 3 && status !== 200; attempt++) {
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${v.id}&format=json`, { headers: { "User-Agent": "PinstripeDaily/1.0 (personal trivia project)" } });
      status = r.status;
    } catch (e) { status = -1; }
    if (status !== 200) await new Promise(r => setTimeout(r, 2000));
  }
  // 401: embedding turned off. 400/404: removed. Anything else may just be YouTube being busy.
  if ([400, 401, 404].includes(status)) broken.push(`${v.date}  ${v.id}  HTTP ${status}  "${v.title}"`);
  else if (status !== 200) unsure.push(`${v.date}  ${v.id}  HTTP ${status}`);
}

console.log(`${videos.length} videos checked${from ? ` (days from ${from} on)` : ""}.`);
if (unsure.length) console.log("\nCouldn't check (try again later):\n  " + unsure.join("\n  "));
if (broken.length) {
  console.log("\nNo longer embeddable. Replace these before their day comes up:\n  " + broken.join("\n  "));
  process.exitCode = 1;
} else console.log("All of them can still be embedded.");
