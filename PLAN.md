# Pinstripe Daily: the plan

A daily Yankees trivia game for Dad, built as a website he adds to his iPhone and iPad home screens. Opening Day is Christmas morning. There's one question a day for a full year, through December 31, 2027.

## How a day plays
1. He reads one clear question and types his answer. Small typos are fine.
2. Each wrong guess, or a tap on "hint", costs a base:
   - First, hint 1 (now worth a triple).
   - Then, hint 2 (now worth a double).
   - Last, four multiple-choice options (worth a single). A wrong pick is a strikeout.
3. The reveal shows the answer, the video playing right in the card (or a photo), and a short story.
4. Season stats: batting average, home runs, a hitting streak ("DiMaggio's was 56") and a calendar where he can make up missed days.

## The season (372 questions)
- **Dec 25–31, 2026:** opening week, the 7 prototype questions.
- **Jan–Dec 2027:** a loose theme each month (see `content/topics.md`), mixed with general Yankees questions from every era.
- **Difficulty follows the weekday:** Mon–Tue easy, Wed–Fri medium, Sat hard, Sun "Stumper."
- **About 2 Reggie questions a month,** plus a Reggie week in October (Oct 18, 2027 is a Monday).

## How each question is made
1. **Topic.** Every day gets a unique answer in `content/topics.md`, so nothing repeats.
2. **Draft.** An agent writes about 10 days at a time, following `content/SPEC.md`. It backs every fact with two reliable sources (Baseball-Reference, SABR, Hall of Fame, MLB.com, Retrosheet, major newspapers) and finds the media.
3. **Independent fact-check.** A separate agent re-verifies every claim from scratch, including that the wrong choices are really wrong, and writes a report to `content/checks/`.
4. **Fixes and approval.** Claude applies the fixes and moves the month into `content/season/`.
5. **Build check.** `node tools/build.mjs` checks the format. It flags missing sources, hints that give the answer away, wrong choices that would count as right, and missing media. It then bundles everything into `site/questions.js`.

## Media
- Videos are YouTube embeds. Each one is checked to make sure it's allowed to play on other sites and shows the right moment.
- Photos are freely licensed (mostly Wikimedia Commons, with credit) and saved in `site/media/`.
- Newspaper pages are only used when they're public domain. Most old front pages are still under copyright, so they're skipped.

## Hosting (separate from the school account)
- **Where it lives:** GitHub Pages, on your personal GitHub account (MPChamp). The address will be https://mpchamp.github.io/pinstripe-daily/.
- **Updates:** every push to the repo republishes the site automatically. `.github/workflows/pages.yml` runs the checks first, so a question that fails them can't go live.
- **Only approved questions go live:** the ones in `content/season/`. Drafts stay unpublished.
- **The repo has to be public** because free GitHub Pages requires it. Anyone who found the repo could read the answers, but the live site has to include them anyway, and the site is hidden from search engines.
- **The repo is also the backup:** every question, source and photo lives there, not on the school account.
- **Optional:** a custom web address, about $12 a year.
- Scores are saved on the device he plays on. If he plays on both his iPhone and his iPad, each keeps its own score. Suggest he use one, probably the iPad.

## Schedule
| When | What |
|---|---|
| Dec 12 | Plan, website, Christmas week and January drafted and fact-checked |
| Dec 13–17 | February to June |
| Dec 18–21 | July to December |
| Dec 22–23 | Publish to the host, test on a real iPhone and iPad, final read-through |
| Dec 25 | Opening Day |

## Still needed from you
- [x] Christmas morning welcome note (keep the current one).
- [x] Hosting account (GitHub: MPChamp).
- [ ] Dad's birthday, plus any games he went to or family Yankees memories to turn into questions. These can be added any time, even after launch.
- [ ] A short Father's Day note (June 20, 2027), shown above that day's question. The question is about Yogi managing his son.
- [ ] An idea for the Dec 31, 2027 finale question.
- [ ] Name: keep "Pinstripe Daily" or personalize it.

## Checking the questions before Christmas
- **Review page:** https://mpchamp.github.io/pinstripe-daily/?review lists every approved question with its answer, hints, choices, story and video, a month at a time.
- **Play any day:** https://mpchamp.github.io/pinstripe-daily/?preview unlocks every day. Each review card also has a "Play this day" link.
- **Pretend it's a certain day:** add `?date=2027-01-05` to see the game exactly as Dad would that day.
- **Test answers stay separate:** answers in preview and date modes never touch Dad's real scores, and a button clears them.
- **The normal address** shows one day at a time, plus a calendar of earlier days he can make up.
