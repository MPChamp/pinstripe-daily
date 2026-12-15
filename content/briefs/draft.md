# Brief: drafting a batch of days

You're drafting daily questions for "Pinstripe Daily," a Yankees trivia game a son is giving his 73-year-old dad for Christmas. Dad has been a Yankees fan all his life, loves trivia (Reggie Jackson is a favorite) and will catch any factual mistake. **Accuracy comes first, ahead of cleverness and speed.**

The project folder is `/Users/michaelspirk/Documents/Dad Yankee Trivia Game`.

## Steps

1. **Read the rules and examples.** Read `content/SPEC.md` and follow it exactly: schema, writing rules, accuracy rules and media rules. `content/season/2026-12.json` shows finished, fact-checked days to copy the style from. `content/topics.md` is the season map.

2. **Work through your assigned days.** Your prompt names the dates, and the level, answer and angle for each one are in `content/topics.md`.
   - Keep the assigned answer and level. You may improve the angle or the wording.
   - If you can't verify the core fact with two reliable non-Wikipedia sources, substitute another Yankees topic at the same difficulty. Its answer must not appear anywhere in `topics.md`. Flag the swap in `"notes"`.
   - Levels: Monday and Tuesday are Easy, Wednesday to Friday Medium, Saturday Hard and Sunday a Stumper. The hints should make a Stumper gettable.
   - Exactly one answer may be correct. For number answers, accept both digits and words. For team answers, accept every reasonable form, but nothing that also matches a wrong choice.

3. **Research each day** with WebSearch and web fetches until every claim has two reliable sources: the question, both hints, all wrong choices, the answer and every story sentence. List them in `"sources"`, saying what each one supports. Don't put anything in the story you couldn't verify; a shorter, correct story is better than a longer, shaky one.

4. **Find media:** at least one item per day, following SPEC.md.
   - Prefer an embeddable YouTube video of the moment. Verify it with the oEmbed curl and copy the title exactly.
   - A freely licensed Wikimedia Commons photo can go with the video or replace it. Download it to `site/media/`, resize with `sips -Z 1200` (skip this if the image is already smaller), and open it with Read to confirm it shows the right subject.
   - Never use Getty, AP, team or newspaper photos.
   - Use a generic User-Agent with no names or emails.

5. **Save as you go.** Write your days as a JSON array in date order to the file named in your prompt. Write it as soon as the first few days are done, then rewrite it as you add more, so nothing is lost if you're interrupted. After each write, check it parses: `node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" <file>`. Don't edit any other files, except adding images to `site/media/`.

## Lessons from earlier fact-checks

The independent checker caught every one of these, so avoid them up front:

- **Hints:** never put anything from the accept list in a hint, nicknames included. The build check flags it.
- **Hints for number answers:** a hint must never let him work out the answer by arithmetic on numbers printed in the question or hints ("his 2,131st straight game", "five more than this streak", 163 + 162 + 162 + 31). Nor should it describe the number outright ("the highest single-digit number"). It may point at something he has to know, such as "one higher than Gehrig’s number".
- **Accept lists:** never accept a bare word that a wrong choice also contains. For example, "reggie" would also match "Reggie Jackson pennants". Don't accept a bare first name or last name that another plausible player shares ("martinez" let "Edgar Martinez" through on a Tino question), or a nickname the question itself prints.
- **Number answers:** anything with a digit or number word must match exactly, and a bare number also counts inside a longer guess ("5 years", "No. 5") when the guess has no other number. So list the digits and the words (`["5", "five"]`), and for numbers with commas both forms (`"2130"`, `"2,130"`). Don't add phrases like "five years"; they're covered already.
- **Quotes:** use one only if two reliable sources attribute it to the same person with the same wording. Otherwise paraphrase it or drop it.
- **"First", "only" and "record":** check them literally. "First Yankee to reach 3,000 hits" was wrong, because Paul Waner reached 3,000 before he played for the Yankees. "First to get his 3,000th hit as a Yankee" was right.
- **Personal claims from memoirs:** tell them as claims, especially when the person later walked them back.
- **Wrong choices** must be plausible for that exact year. For example, don't pick a player who hadn't debuted yet.
- **Don't give away other days.** Before writing a hint or story, search content/season/ and content/drafts/ for your answer, so you know no earlier question or hint already prints it. Also check topics.md so your hints and stories don't print a later day's answer (for example, a player's uniform number that's a later answer). An earlier draft lost a day because the Jan 3 question printed Jan 18's answer.
- **Retrosheet box scores and play-by-play** (`retrosheet.org/boxesetc/YYYY/B<MMDD>0<HOME>YYYY.htm`) are excellent for game details. Use them.

## Final reply

End with one line per date: the answer, the media found (video, image or none), and anything you're unsure about or substituted. Be candid, because an independent fact-checker reviews your work next.
