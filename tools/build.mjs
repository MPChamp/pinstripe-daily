// Checks every approved question and bundles them into site/questions.js.
//   node tools/build.mjs            approved content only (content/season/*.json)
//   node tools/build.mjs --drafts   also include content/drafts/*.json, for previewing
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const withDrafts = process.argv.includes("--drafts");
const SEASON_START = "2026-12-25", SEASON_END = "2027-03-31"; // the season ends as baseball starts
const LEVEL_BY_DAY = ["Stumper", "Easy", "Easy", "Medium", "Medium", "Medium", "Hard"]; // Sun..Sat
const LEVEL_OVERRIDES = new Set(["2026-12-25"]);

// Same matching as site/app.js
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[’']/g, "").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/[^a-z0-9 ]/g, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
const NUMBERISH = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/;
function match(guess, accept) {
  const g = norm(guess); if (!g) return false;
  return accept.some(x => {
    const a = norm(x); if (!a) return false;
    if (g === a) return true;
    const tol = NUMBERISH.test(a) ? 0 : a.length >= 8 ? 2 : a.length >= 5 ? 1 : 0;
    if (tol && lev(g, a) <= tol) return true;
    if (!(" " + g + " ").includes(" " + a + " ")) return false;
    const rest = (" " + g + " ").split(" " + a + " ").join(" ");
    if (NUMBERISH.test(a)) return !NUMBERISH.test(rest);
    return a.length >= 3 && !rest.includes(" or ");
  });
}

const dirs = ["content/season", ...(withDrafts ? ["content/drafts"] : [])];
const days = new Map(), errors = [], warnings = [];
for (const dir of dirs) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  for (const f of fs.readdirSync(abs).filter(f => f.endsWith(".json")).sort()) {
    let arr;
    try { arr = JSON.parse(fs.readFileSync(path.join(abs, f), "utf8")); } catch (e) { errors.push(`${dir}/${f}: not valid JSON (${e.message})`); continue; }
    for (const q of arr) {
      if (days.has(q.date)) { if (dir === "content/season") errors.push(`${q.date}: appears twice`); continue; } // approved wins over drafts
      days.set(q.date, { ...q, _file: `${dir}/${f}` });
    }
  }
}

for (const [date, q] of days) {
  const E = m => errors.push(`${date} (${q._file}): ${m}`), W = m => warnings.push(`${date}: ${m}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) E("bad date");
  const dow = new Date(date + "T12:00:00").getDay();
  if (!LEVEL_OVERRIDES.has(date) && q.level !== LEVEL_BY_DAY[dow]) W(`level is ${q.level}, weekday expects ${LEVEL_BY_DAY[dow]}`);
  for (const k of ["category", "question", "answer"]) if (!q[k] || typeof q[k] !== "string") E(`missing ${k}`);
  if ((q.question || "").split(/\s+/).length > 55) W("question is long");
  if (!Array.isArray(q.accept) || !q.accept.length) E("missing accept list");
  else if (q.accept.some(a => a !== a.toLowerCase())) W("accept list should be lowercase");
  if (!Array.isArray(q.hints) || q.hints.length !== 2) E("needs exactly 2 hints");
  if (!Array.isArray(q.choices) || q.choices.length !== 4) E("needs exactly 4 choices");
  else {
    if (new Set(q.choices.map(norm)).size !== 4) E("choices repeat");
    if (q.accept && !match(q.choices[0], q.accept)) E(`first choice "${q.choices[0]}" isn't accepted as the answer`);
    q.choices.slice(1).forEach(c => {
      // Also try the ways he might type a wrong number: "number 9", "9 years".
      // And a hedge between two choices ("37 or 39", "Combs or Koenig") must never count.
      const hedges = [`${c} or ${q.choices[0]}`, `${q.choices[0]} or ${c}`];
      const forms = /^\d+$/.test(norm(c)) ? [c, `number ${c}`, `no. ${c}`, `#${c}`, `${c} years`, `${c} titles`, ...hedges] : [c, ...hedges];
      const hit = q.accept && forms.find(f => match(f, q.accept));
      if (hit) E(`wrong choice "${c}" would be accepted as correct (as "${hit}")`);
    });
  }
  if (q.accept && !match(q.answer, q.accept)) W(`answer "${q.answer}" isn't matched by its own accept list`);
  (q.hints || []).forEach((h, i) => { if (q.accept && q.accept.some(a => norm(a).length >= 4 && (" " + norm(h) + " ").includes(" " + norm(a) + " "))) W(`hint ${i + 1} may give away the answer`); });
  if (!Array.isArray(q.story) || !q.story.length || q.story.length > 3) E("story needs 1 to 3 paragraphs");
  if (!Array.isArray(q.media) || !q.media.length) (q._file.startsWith("content/season") ? E : W)("no media");
  for (const m of q.media || []) {
    if (m.type === "youtube") { if (!/^[\w-]{11}$/.test(m.id || "")) E(`bad YouTube id ${m.id}`); }
    else if (m.type === "image") {
      if (!m.src || !fs.existsSync(path.join(root, "site", m.src))) E(`image missing: site/${m.src}`);
      if (!m.credit) E(`image ${m.src} has no credit`);
    } else E(`unknown media type ${m.type}`);
  }
  if (!Array.isArray(q.sources) || q.sources.length < 2) E("needs at least 2 sources");
}

// Coverage
const missing = [];
for (let d = new Date(SEASON_START + "T12:00:00"); d <= new Date(SEASON_END + "T12:00:00"); d.setDate(d.getDate() + 1)) {
  const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (!days.has(s)) missing.push(s);
}

const out = [...days.values()].sort((a, b) => (a.date < b.date ? -1 : 1))
  .map(({ _file, sources, notes, ...keep }) => keep);
fs.writeFileSync(path.join(root, "site/questions.js"), "window.SEASON=" + JSON.stringify(out) + ";\n");

const firstGap = missing[0];
console.log(`${out.length} days bundled into site/questions.js${withDrafts ? " (including drafts)" : ""}.`);
console.log(missing.length ? `${missing.length} days still to write; the first gap is ${firstGap}.` : "Every day of the season is covered.");
if (warnings.length) console.log("\nWarnings:\n  " + warnings.join("\n  "));
if (errors.length) { console.log("\nErrors:\n  " + errors.join("\n  ")); process.exitCode = 1; }
