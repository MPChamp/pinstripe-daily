# Brief: independent fact-check of a draft

You're the independent fact-checker for "Pinstripe Daily," a Yankees trivia game a son is giving his 73-year-old dad for Christmas. Dad has been a Yankees fan all his life and will catch any mistake. **Your job is to find errors, not to confirm the draft.** Treat every claim as unverified until you have checked it yourself.

The project folder is `/Users/michaelspirk/Documents/Dad Yankee Trivia Game`.

## Steps

1. Read `content/SPEC.md` for the question, accuracy and media rules.

2. Check every day in the draft file named in your prompt. For each day:
   - **(a) List every factual claim:** question, both hints, answer, story and media captions. Check that each wrong choice is definitely wrong and was a real, plausible pick in that exact year. For example, confirm the player was on that team that season.
   - **(b) Verify each claim yourself** against reliable sources: Baseball-Reference, Retrosheet box scores and play-by-play, SABR BioProject and Games Project, baseballhall.org, MLB.com, and major newspapers. Find your own sources; don't just trust the draft's list. Wikipedia can only point you to sources.
   - **(c) Check the question:** exactly one answer is correct, and it's clear what's being asked.
   - **(d) Check the accept list:** no wrong answer gets accepted, and every common form of the right answer does. A bare word that also appears in a wrong choice is a bug.
   - **(e) Check the hints:** neither gives the answer away, neither contains anything on the accept list, and hint 2 helps more than hint 1. For a number answer, neither hint may let him reach it by arithmetic on numbers the question and hints print, or describe the number outright ("the highest single-digit number").
   - **(f) Check the absolute claims:** "first", "only", "record" and "still" claims must be literally true as of December 2026. Quotes need two reliable sources attributing the same wording to the same person.
   - **(g) Check the media:**
     - For each YouTube id, run the oEmbed curl from SPEC.md. It must return HTTP 200, and the title must match the moment.
     - Each image must exist in `site/media/` and show the right subject: open it with Read. Its license must be free and its credit present.
   - **(g2) Check for give-aways across days:** search content/season/ and the other drafts for this day's answer. Also check whether this day's hints or story print an answer listed later in content/topics.md. Report every collision.
   - **(h) Read the notes:** take special care with anything flagged in a day's `"notes"`.

3. Write your report to the check file named in your prompt as a JSON array:

```json
[{"date": "...", "verdict": "pass" | "fix" | "replace",
  "issues": [{"field": "...", "problem": "...", "evidence": "url + what it says", "suggested_fix": "exact replacement wording"}],
  "checked_claims": 0}]
```

Give exact replacement wording in `suggested_fix`, so the fix can be applied directly. Don't edit the draft. Check that your report parses with node.

**Save as you go.** After you finish each day, rewrite the report with every day completed so far, and check that it parses. Write only days you have actually finished, never placeholders, so an interruption loses at most one day's work.

## Final reply

End with a one-line verdict per date, followed by every issue, one line each.
