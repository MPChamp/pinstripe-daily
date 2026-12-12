# Question spec

Every question in Pinstripe Daily follows this spec. It applies to drafting agents, fact-checking agents and later edits.

## Who plays it

The player is a 73-year-old lifelong Yankees fan who loves trivia. Reggie Jackson is a favorite. He plays one question a day on an iPhone or iPad. He knows the lore and will catch any mistake, so accuracy comes before cleverness every time.

## How a day plays

1. He reads the question and types an answer.
2. Each wrong guess, or a tap on "hint", reveals the next step: hint 1, then hint 2, then four multiple-choice options.
3. The score works like running the bases:
   - Right with no hints: home run.
   - Right after hint 1: triple.
   - Right after hint 2: double.
   - Right from the four choices: single.
   - Wrong choice: strikeout.
4. The reveal then shows the answer, the media (a video or photo) and a short story.

## File format

Each file is a JSON array with one object per day:

```json
{
  "date": "2027-01-04",
  "level": "Easy",
  "category": "Name the player",
  "question": "In 1956, one Yankee won the American League Triple Crown, leading the league in batting average, home runs and RBIs. Who was he?",
  "answer": "Mickey Mantle",
  "accept": ["mickey mantle", "mantle", "the mick", "mick"],
  "hints": ["He was a switch-hitter from Oklahoma.", "He wore No. 7."],
  "choices": ["Mickey Mantle", "Yogi Berra", "Hank Bauer", "Moose Skowron"],
  "story": ["First paragraph.", "Second paragraph."],
  "media": [
    {"type": "youtube", "id": "VIDEO_ID", "start": 0, "title": "title exactly as oEmbed returns it"},
    {"type": "image", "src": "media/2027-01-04-mantle.jpg", "alt": "Mickey Mantle batting at Yankee Stadium", "credit": "Photo: Author name, CC BY-SA 4.0, via Wikimedia Commons", "page": "https://commons.wikimedia.org/wiki/File:..."}
  ],
  "sources": [
    {"url": "https://www.baseball-reference.com/...", "supports": "1956 Triple Crown: .353, 52 HR, 130 RBI"},
    {"url": "https://sabr.org/bioproj/person/mickey-mantle/", "supports": "switch-hitter from Commerce, Oklahoma"}
  ],
  "notes": "Anything a fact-checker should know. Leave empty if nothing."
}
```

Optional field: `"intro"` holds a personal note shown above the question, for Christmas, his birthday or Father's Day. Only the family writes these; never invent one.

## Writing rules

**Question**
- Ask one complete, specific question that says exactly what kind of answer is wanted: a player, a team, a number, a year or a nickname.
- No riddles and no vague teasers. "Three swings. Three pitchers." is a bad question.
- Name the year or date whenever it makes the question clearer.
- Exactly one answer can be correct. If two players could fit, add a detail that rules one out.
- Keep it to 45 words or fewer.

**Hints**
- Write exactly 2 hints.
- Hint 1 helps a little. Hint 2 helps a lot.
- Neither hint may contain the answer or an obvious piece of it.

**Choices** (the last hint)
- Give exactly 4 choices, with the correct answer first. The app shuffles them.
- The 3 wrong choices are real and plausible: same era, same kind of thing, such as teammates at the same position. Each must be definitely wrong.

**Accept list**
- Use lowercase.
- Include the full name, the last name and well-known nicknames.
- For numbers, include both digits and words, such as "60" and "sixty".
- Never accept something that would also fit a wrong answer. If two players share a last name, don't accept the bare last name.
- The app already forgives small typos, so don't list misspellings.

**Story**
- Write 1 to 3 short paragraphs, each 60 words or fewer.
- Say what happened, then add one fun detail he might not know.
- Write plainly and warmly, like a friend who knows baseball. He knows the basics, so don't over-explain.

**Style**
- Use digits for scores and stats: 8–4, .353, 52 home runs.
- Use curly apostrophes and quotes (’ “ ”) and en dashes in scores (8–4).

## Accuracy rules

1. **Two sources per fact.** Every fact needs two reliable sources: the question, each hint, every wrong choice being wrong, the answer and every sentence of the story.
   - Preferred sources: Baseball-Reference, SABR (BioProject and Games Project), the Baseball Hall of Fame (baseballhall.org), MLB.com, Retrosheet, the Yankees' own site, and major newspapers (NYT, AP and others).
   - Wikipedia can point you to a source, but it can never be one of the two.
2. **If sources disagree, leave the fact out.** Use something else, or word it so it's true either way.
3. **No "still", "only", "first" or "record" claims unless verified as of December 2026.** Better yet, frame them historically: "set a record" rather than "holds the record."
4. **Don't write about the 2026 season unless you verified it with a search.** Training knowledge may be out of date.
5. **Trust a quote only if two sources attribute it to the same person.** Otherwise paraphrase it, or drop it.
6. **Don't treat legends as fact.** Present a famous myth as a myth, if you use it at all.

## Media rules

Every day needs at least 1 media item, and a video of the moment itself is best. For a player question without a single famous moment, a good photo of the player is fine. Never embed a video or image you haven't checked.

**YouTube**
- Prefer the official MLB or Yankees channels.
- Check every video with
  `curl -s -w "\n%{http_code}" "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=VIDEO_ID&format=json"`
  - HTTP 200: the video can be embedded. Copy its `title` exactly.
  - 401: embedding is disabled, so don't use it.
  - 400 or 404: the video doesn't exist.
- The title must clearly match the moment.
- Add a `start` (in seconds) only if you know where the moment begins.

**Images**
- Use only freely licensed or public-domain images from Wikimedia Commons, the Library of Congress or the National Archives.
- Never use Getty, AP, team or newspaper photos, or anything without a clear free license.
- Find images through the Commons API, for example:
  `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=Mickey%20Mantle&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1200&format=json`
- Send a generic User-Agent header such as `PinstripeDaily/1.0 (personal trivia project)`. Never put a name or email in it.
- Download the image into `site/media/` as `<date>-<short-slug>.jpg` (or .png), then shrink it with `sips -Z 1200 <file>`.
- Open the downloaded file with the Read tool to confirm it shows the right subject.
- Fill in `credit` (author, license, "via Wikimedia Commons") and `page` (the file's Commons page URL).

**Newspaper pages**
- Use only public-domain pages, such as Library of Congress Chronicling America (roughly pre-1930), and treat them like images.
- Otherwise skip newspapers.

## Difficulty by weekday

| Day | Level | Who gets it |
|---|---|---|
| Mon, Tue | Easy | Any casual Yankees fan |
| Wed, Thu, Fri | Medium | A lifelong fan, maybe after one hint |
| Sat | Hard | Real depth needed |
| Sun | Stumper | A deep cut that the hints make gettable |

The level in each file follows this table, except for days marked as an override in `topics.md`.
