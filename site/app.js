(() => {
"use strict";

// ---------- data ----------
const DAYS = (window.SEASON || []).slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
const BY = Object.fromEntries(DAYS.map(d => [d.date, d]));
const WORD = ["Strikeout", "Single", "Double", "Triple", "Home run!"];
const WORTH = ["a strikeout", "a single", "a double", "a triple", "a home run"];
const AB = ["K", "1B", "2B", "3B", "HR"];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- dates (always local time) ----------
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const longDate = s => toDate(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
const shortDate = s => toDate(s).toLocaleDateString("en-US", { month: "long", day: "numeric" });

// ?preview unlocks every day; ?date=YYYY-MM-DD pretends it is that day. Both keep a separate score.
const qs = new URLSearchParams(location.search);
const FAKE = /^\d{4}-\d{2}-\d{2}$/.test(qs.get("date") || "") ? qs.get("date") : null;
const PREVIEW = qs.has("preview");
const TEST = PREVIEW || !!FAKE;
const today = FAKE || (PREVIEW && DAYS.length ? DAYS[DAYS.length - 1].date : ymd(new Date()));
const KEY = TEST ? "pinstripe-daily-test" : "pinstripe-daily-v1";

// ---------- saved progress ----------
let S = { v: 1, days: {} };
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.days) S = v; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const rec = date => S.days[date] || (S.days[date] = { h: 0, tries: [], done: false, b: 0 });
const played = date => !!(S.days[date] && S.days[date].done);
// A whole year of scores lives on this device: ask the browser not to clear it to free up space.
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}

// The trivia season runs from Christmas to the end of March, "to hold you until baseball season."
const SEASON_END = "2027-03-31";
const open = DAYS.filter(d => d.date <= today);
let sel = BY[today] ? today : open.length ? open[open.length - 1].date : null;
// A day inside the season whose question isn't published yet: say so, rather than "that's the whole season".
const waiting = !BY[today] && !!open.length && today <= SEASON_END;
const want = qs.get("day"); // test links from the review page jump straight to a day
if (TEST && want && BY[want] && want <= today) sel = want;
let fb = "", refocus = false;

// ---------- answer matching: forgiving on spelling, strict on substance ----------
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[’']/g, "").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/[^a-z0-9 ]/g, " ").replace(/\b(the|a|an)\b/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
// Anything with a number in it gets no typo allowance: "12 rings" is not "10 rings".
const NUMBERISH = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/;
function match(guess, accept) {
  const g = norm(guess);
  if (!g) return false;
  return accept.some(x => {
    const a = norm(x);
    if (!a) return false;
    if (g === a) return true;
    const tol = NUMBERISH.test(a) ? 0 : a.length >= 8 ? 2 : a.length >= 5 ? 1 : 0;
    if (tol && lev(g, a) <= tol) return true;
    if (!(" " + g + " ").includes(" " + a + " ")) return false;
    const rest = (" " + g + " ").split(" " + a + " ").join(" ");
    // A number counts inside a longer guess ("5 years", "number twenty") only if the rest of the guess
    // names no other number, in digits or words: "37 or 39" and "thirty seven or 39" are both wrong.
    if (NUMBERISH.test(a)) return !NUMBERISH.test(rest);
    // A hedge between two answers ("Combs or Koenig") doesn't count either.
    return a.length >= 3 && !rest.includes(" or ");
  });
}

// Choices are stored correct-first; show them in a fixed shuffled order per day.
function order(date) {
  let h = 0;
  for (const c of date) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const idx = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}

// ---------- drawing ----------
function diamond(w, cls) {
  const H = [60, 104], F = [104, 60], S2 = [60, 16], T = [16, 60];
  const lines = [[H, F], [F, S2], [S2, T], [T, H]].map((s, i) => `<line x1="${s[0][0]}" y1="${s[0][1]}" x2="${s[1][0]}" y2="${s[1][1]}" class="${i < w ? "on" : ""}"/>`).join("");
  const bases = [F, S2, T].map(([x, y], i) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" transform="rotate(45 ${x} ${y})" class="b ${i + 1 <= w ? "on" : ""}"/>`).join("");
  return `<svg class="dia ${cls}" viewBox="0 0 120 120" aria-hidden="true"><polygon class="field" points="60,16 104,60 60,104 16,60"/>${lines}${bases}<path class="b ${w >= 4 ? "on" : ""}" d="M51 97h18v9l-9 9l-9-9z"/></svg>`;
}

function media(list) {
  return (list || []).map(m => {
    if (m.type === "youtube") {
      const start = m.start ? `&amp;start=${Number(m.start) | 0}` : "";
      return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${esc(m.id)}?rel=0&amp;playsinline=1${start}" title="${esc(m.title || "Highlight video")}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    }
    if (m.type === "image") {
      const credit = m.credit ? (m.page ? `<a href="${esc(m.page)}" target="_blank" rel="noopener">${esc(m.credit)}</a>` : esc(m.credit)) : "";
      return `<figure><img src="${esc(m.src)}" alt="${esc(m.alt || "")}" loading="lazy">${credit ? `<figcaption>${credit}</figcaption>` : ""}</figure>`;
    }
    return "";
  }).join("");
}

function nextAction() {
  const t = BY[today] && sel !== today && !played(today) ? today : null;
  const missed = t || (open.find(x => x.date !== sel && !played(x.date)) || {}).date;
  if (missed) return `<button class="btn" type="button" data-go="${missed}">${missed === today ? "Play today’s question" : `Play ${esc(shortDate(missed))}, which you missed`}</button>`;
  if (waiting) return `<p>Today’s question is still warming up in the bullpen. Check back later today.</p>`;
  return `<p>${today >= SEASON_END ? "That’s the last question. Baseball’s back, so enjoy the season!" : "You’re all caught up. See you tomorrow!"}</p>`;
}

// ---------- views ----------
function card() {
  const el = $("#card");
  if (!DAYS.length) { el.innerHTML = "<p>No questions are loaded yet.</p>"; return; }
  if (!sel) {
    const first = DAYS[0].date;
    const n = Math.round((toDate(first) - toDate(today)) / 864e5);
    el.innerHTML = `<div class="meta"><div><h2 class="date">Opening Day</h2><div class="tag">${esc(longDate(first))}</div></div></div><p class="q">The season starts in ${n} day${n === 1 ? "" : "s"}. Come back then for the first question.</p>`;
    return;
  }
  const p = BY[sel], d = rec(sel);
  const latest = sel === open[open.length - 1].date;
  const over = today > SEASON_END && latest
    ? `<p class="intro wait">That’s the end of the trivia season, because baseball’s back. ${open.some(x => !played(x.date)) ? "You can still play any day you missed: tap a day with a dot on the calendar below." : "You played every single day. Enjoy the season!"}</p>`
    : "";
  const head = (waiting && latest ? `<p class="intro wait">Today’s question is still warming up in the bullpen. Check back later today. Here’s your most recent one.</p>` : over)
    + `<div class="meta"><div><h2 class="date">${esc(longDate(p.date))}</h2><div class="tag">${esc(p.level)}</div></div><div class="cat">${esc(p.category)}</div></div>`
    + (p.intro ? `<p class="intro">${esc(p.intro)}</p>` : "")
    + `<p class="q">${esc(p.question)}</p>`;

  if (d.done) {
    const sub = d.b === 0
      ? (d.pick != null ? `You picked ${esc(p.choices[d.pick])}.` : "Better luck next time.")
      : d.h === 0 ? "No hints needed." : d.h === 3 ? "Got it from the choices." : `Got it after ${d.h} hint${d.h > 1 ? "s" : ""}.`;
    el.innerHTML = head
      + `<div class="res" id="res" tabindex="-1">${diamond(d.b, "won")}<div><div class="big">${WORD[d.b]}</div><div class="sub">${sub}</div></div></div>`
      + `<div class="ans"><span>The answer</span><strong>${esc(p.answer)}</strong></div>`
      + `<div class="media">${media(p.media)}</div>`
      + `<div class="story">${(p.story || []).map(s => `<p>${esc(s)}</p>`).join("")}</div>`
      + `<div class="acts">${nextAction()}</div>`;
    return;
  }

  const w = 4 - d.h;
  const hints = d.h ? `<ol class="hints">${p.hints.slice(0, Math.min(d.h, 2)).map((h, j) => `<li><b>Hint ${j + 1}</b>${esc(h)}</li>`).join("")}</ol>` : "";
  const play = d.h < 3
    ? `<form id="gf" autocomplete="off"><label for="g">Your answer</label><div class="row"><input id="g" name="g" type="text" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn" type="submit">Guess</button></div></form>`
    : `<p class="pick">Last chance: pick one</p><div class="opts">${order(p.date).map(k => `<button type="button" class="opt" id="opt-${k}" data-k="${k}">${esc(p.choices[k])}</button>`).join("")}</div>`;
  const tries = d.tries.length ? `<p class="tries">Guessed so far: ${d.tries.map(esc).join(", ")}</p>` : "";
  const label = d.h < 2 ? "Give me a hint" : d.h === 2 ? "Show me the choices" : "I give up, show me the answer";
  el.innerHTML = head
    + `<div class="worth">${diamond(w, "")}<div><strong>Worth ${WORTH[w]}</strong><span>${d.h < 3 ? "Each hint or wrong guess costs one base." : "A wrong pick is a strikeout."}</span></div></div>`
    + hints + play + tries
    + `<p class="fb" role="status">${esc(fb)}</p><button class="ghost" id="hint" type="button">${label}</button>`;
  if (refocus && $("#g")) $("#g").focus();
  refocus = false;
}

function stats() {
  const done = open.filter(x => played(x.date)).map(x => S.days[x.date].b);
  const hits = done.filter(b => b > 0).length, hr = done.filter(b => b === 4).length, tb = done.reduce((a, b) => a + b, 0);
  const avg = done.length ? (hits / done.length).toFixed(3).replace(/^0/, "") : ".000";
  let run = 0, best = 0;
  for (const x of open) {
    const r = S.days[x.date];
    if (r && r.done && r.b > 0) { run++; best = Math.max(best, run); }
    else if (!(x.date === today && !played(x.date))) run = 0; // today not played yet doesn't break the streak
  }
  $("#stats").innerHTML = `<div class="figs"><div><b>${avg}</b><span>Batting average</span></div><div><b>${hr}</b><span>Home runs</span></div><div><b>${run}</b><span>Hitting streak</span></div><div><b>${done.length}</b><span>Days played</span></div></div>`
    + `<p class="best">${hits} hit${hits === 1 ? "" : "s"} and ${tb} total base${tb === 1 ? "" : "s"} so far. Best hitting streak: ${best}. DiMaggio’s was 56.</p>`;
}

function cal() {
  const box = $("#cal");
  if (!DAYS.length || today < DAYS[0].date) { box.innerHTML = ""; return; }
  const first = toDate(DAYS[0].date), last = toDate(DAYS[DAYS.length - 1].date), now = toDate(today);
  const end = now < last ? now : last;
  const months = [];
  for (let y = first.getFullYear(), m = first.getMonth(); y < end.getFullYear() || (y === end.getFullYear() && m <= end.getMonth()); m === 11 ? (y++, m = 0) : m++) months.push([y, m]);
  box.innerHTML = months.reverse().map(([y, m]) => {
    const n = new Date(y, m + 1, 0).getDate();
    const startDay = y === first.getFullYear() && m === first.getMonth() ? first.getDate() : 1;
    const from = startDay - new Date(y, m, startDay).getDay(); // back up to that week's Sunday
    let cells = ["S", "M", "T", "W", "T", "F", "S"].map(c => `<div class="dow" aria-hidden="true">${c}</div>`).join("");
    for (let dd = from; dd <= n; dd++) {
      const ds = dd >= 1 ? `${y}-${pad(m + 1)}-${pad(dd)}` : "";
      if (!ds || !BY[ds]) { cells += `<div class="cell off"></div>`; continue; }
      if (ds > today) { cells += `<div class="cell later" aria-hidden="true">${dd}</div>`; continue; }
      const r = S.days[ds], fin = r && r.done;
      const mark = fin ? `<i class="${r.b === 4 ? "hr" : ""}">${AB[r.b]}</i>` : "<i>•</i>";
      const cls = "cell" + (ds === sel ? " sel" : "") + (ds === today ? " today" : "") + (fin ? "" : " open");
      cells += `<button type="button" class="${cls}" data-go="${ds}" aria-label="${esc(longDate(ds))}, ${fin ? WORD[r.b] : "not played yet"}">${dd}${mark}</button>`;
    }
    const title = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    return `<div class="month"><h3>${title}</h3><div class="grid">${cells}</div></div>`;
  }).join("");
  box.insertAdjacentHTML("afterbegin", `<p class="best">Missed a day? Tap any earlier day on the calendar to play it. Days you haven’t played yet are marked with a dot.</p>`);
}

// ---------- review page (?review): every question with its answer, a month at a time ----------
function review() {
  document.title = "Pinstripe Daily: review";
  document.querySelector(".season").hidden = true;
  document.querySelector(".foot").hidden = true;
  $(".lede").textContent = "Review page: every question with its answer showing. The game itself still unlocks one day at a time; this page isn’t linked from it.";
  const months = [...new Set(DAYS.map(d => d.date.slice(0, 7)))];
  const nameOf = ym => toDate(ym + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" });
  let cur = months.includes(qs.get("month")) ? qs.get("month") : months[0];
  const draw = () => {
    const list = DAYS.filter(d => d.date.startsWith(cur));
    $("main").innerHTML = `<nav class="chips" aria-label="Month">${months.map(m => `<button type="button" class="chip" data-month="${m}"${m === cur ? ' aria-current="true"' : ""}>${esc(nameOf(m))}</button>`).join("")}</nav>`
      + `<p class="rvcount">${list.length} questions in ${esc(nameOf(cur))}. ${DAYS.length} approved in all.</p>`
      + list.map(p => `<article class="card rv" id="d-${p.date}">
<div class="meta"><div><h2 class="date">${esc(longDate(p.date))}</h2><div class="tag">${esc(p.level)}</div></div><div class="cat">${esc(p.category)}</div></div>
${p.intro ? `<p class="intro">${esc(p.intro)}</p>` : ""}<p class="q">${esc(p.question)}</p>
<dl class="rvl">
<dt>Answer</dt><dd><strong>${esc(p.answer)}</strong><span>Also accepts: ${p.accept.map(esc).join(", ")}</span></dd>
<dt>Hint 1</dt><dd>${esc(p.hints[0])}</dd>
<dt>Hint 2</dt><dd>${esc(p.hints[1])}</dd>
<dt>Choices</dt><dd>${order(p.date).map(k => k === 0 ? `<strong>${esc(p.choices[k])} (correct)</strong>` : esc(p.choices[k])).join(" · ")}</dd>
</dl>
<div class="media">${media(p.media)}</div>
<div class="story">${(p.story || []).map(s => `<p>${esc(s)}</p>`).join("")}</div>
<a class="ghost" href="?preview&amp;day=${p.date}">Play this day</a>
</article>`).join("");
  };
  document.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (!b) return;
    cur = b.dataset.month; draw(); window.scrollTo(0, 0);
  });
  draw();
}

function render() { card(); stats(); cal(); }

// ---------- actions ----------
function finish(b, pick) {
  const d = rec(sel);
  d.done = true; d.b = b; d.at = Date.now();
  if (pick != null) d.pick = pick;
  fb = ""; save(); render();
  const r = $("#res");
  if (r) { r.focus({ preventScroll: true }); $("#card").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }
}
function hint() {
  const d = rec(sel);
  if (d.done) return;
  if (d.h < 3) { d.h++; fb = ""; save(); render(); } else finish(0);
}
function guess(text) {
  const p = BY[sel], d = rec(sel);
  if (d.done || d.h >= 3) return;
  const t = text.trim();
  if (!t) { fb = "Type an answer first."; refocus = true; render(); return; }
  if (match(t, p.accept)) return finish(4 - d.h);
  d.tries.push(t); d.h++;
  fb = d.h < 3 ? `“${t}” isn’t it. Here’s a hint.` : `“${t}” isn’t it. Here are four choices.`;
  refocus = d.h < 3; save(); render();
}
function choose(k) {
  const d = rec(sel);
  if (d.done || d.h < 3) return;
  if (k === 0) finish(1); else finish(0, k);
}

document.addEventListener("click", e => {
  const t = e.target.closest("button");
  if (!t) return;
  if (t.dataset.go) {
    sel = t.dataset.go; fb = ""; render();
    $("#card").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    return;
  }
  if (t.id === "hint") return hint();
  if (t.classList.contains("opt")) return choose(+t.dataset.k);
});
document.addEventListener("submit", e => {
  if (e.target.id !== "gf") return;
  e.preventDefault();
  guess($("#g").value);
});
// Left open overnight? Load the new day's question when he comes back to it.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !TEST && ymd(new Date()) !== today) location.reload();
});

if (qs.has("review")) { review(); return; }
if (TEST) {
  $("#mode").innerHTML = `Test mode: every day up to ${esc(longDate(today))} is unlocked. Test answers are kept apart from the real ones. <button type="button" class="ghost" id="wipe">Clear my test answers</button>`;
  $("#wipe").addEventListener("click", () => { S = { v: 1, days: {} }; save(); fb = ""; render(); });
}
render();
})();
