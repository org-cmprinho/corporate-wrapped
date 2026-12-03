# Corporate Wrapped 2026

A year-in-review for office workers, made entirely of random numbers. You join a video call that never ends, and somebody screen-shares a deck about your year: minutes in meetings, minutes talking on mute, how often you asked "Can you hear me?", how many sources your AI made up.

Live at **https://wrapped.by-benny.de** (once deployed, see below).

- Plain HTML, CSS and JavaScript modules. No framework, no build step, no dependencies.
- Every wrap comes from one random seed, written into the URL (`#w=…`), so a shared link replays the same wrap.
- The page makes no third-party requests: fonts and photos are self-hosted, and there are no analytics.

## Run it locally

ES modules don't load from `file://`, so serve the `docs/` folder:

```bash
uv run --no-project python -m http.server 8000 -d docs
```

Then open http://localhost:8000.

Python's built-in server doesn't serve custom 404 pages. To see the "source not found" page, open http://localhost:8000/404.html directly.

## Tests

```bash
node --test
```

The tests generate 5,000 wraps and check every one. They also render every quip at the edges of its range. Things they catch:

- numbers outside their range
- leftover `{placeholders}`
- "1 times" and other broken plurals
- float artefacts like `2.2000000000000028`
- straight quotes in rendered text
- missing photo credits
- slide colours below 4.5:1 contrast

## Project layout

```
docs/                    ← everything GitHub Pages serves
  index.html             lobby, call frame, toolbar, leave dialog, link-preview tags
  styles.css             tokens, layout, slide themes, spreadsheet screen
  404.html               "Source not found" (also the site-wide 404)
  og-card.html, og.png   link-preview image and its source
  js/content/en.js       ALL jokes and copy ← edit this to add jokes
  js/content/index.js    picks the language (a de.js can join later)
  js/wrap.js             generateWrap(seed, content, answers) → plain data, no DOM
  js/profile.js          survey answers ↔ the `p` code, and the rules they imply
  js/rng.js              seeded randomness, wrap codes
  js/format.js           en-US number formatting, plurals, smart quotes, templates
  js/link.js             reading and writing #w=…&p=…
  js/session.js          remembers which wraps this tab made (so they aren't "shared")
  js/app.js              draws the lobby and slides, navigation, sharing
  js/survey.js           the /custom/ survey form
  custom/index.html      the "mandatory pre-meeting survey"
  fonts/, img/           self-hosted Archivo font and Unsplash photos
  CNAME, .nojekyll       GitHub Pages settings
tests/                   node:test suite, incl. golden wraps (not published)
specs/                   design notes and plans (not published)
```

## Adding a joke

Add an entry to `stats` in [`docs/js/content/en.js`](docs/js/content/en.js):

```js
{
  id: 'printer-jams',            // unique and stable: renaming it changes shared links that show it
  topic: 'printing',             // a wrap shows at most 2 stats per topic
  tags: ['printing'],            // what the /custom/ survey acts on (see below)
  lead: 'The printer jammed on you',
  label: ['time', 'times'],      // or a plain string
  short: 'printer jams',         // the stat's line on the summary card
  min: 4,
  max: 40,                       // per person per year
  x: { fractionOf: [0.1, 0.4] }, // optional second number for {x}, always 1..n
  // research: where the range comes from (not shown on the page)
  quips: [
    'It could tell you were in a hurry.',
    '{x:time|times} it was the one page you needed.',
  ],
},
```

**Placeholders in `lead`, `label` and quips:**

| Placeholder | Means |
|---|---|
| `{n}` | the number |
| `{x}` | the second number |
| `{hours}`, `{days}` | `n` minutes converted |
| `{rest}` | `100 − n`, for percent stats |
| `{tool}` | this wrap's fake internal tool |
| `{km}`, `{comparison}` | for the scroll stat |

**Plurals:** `{x:time|times}` renders "1 time" or "5 times".

**Quotes:** type plain `'quotes'`. They're turned into ‘typographic’ ones when rendered.

**Other options:**
- `format: 'percent'`: one decimal, shown with %.
- `screen: 'spreadsheet'` with a `formula`: drawn as a spreadsheet.
- `weight: 2`: shown more often.
- `scale: 'log'`: draws small values more often than big ones. Use it for skewed real-world numbers, like unread emails, where the median is about 5 but the mean is 500.
- `badge: 'of “Can you hear me?” askers worldwide'`: lets the "You're in the top 0.4%" slide use this stat.
- A quip can also be a function `(n, ctx) => string` when the joke needs maths, or `{ text, tags }` so answers can rule it out (no printer quip for someone who unticked the printer).
- `subject: 'adapter'`: jokes, personas, phrases and genres sharing a subject appear at most twice per wrap. Give jokes with the same subject the same `topic`, or the topic cap can let three of them through. A test checks this.
- **Tags rule jokes out, not just in.** Any tag the answers exclude drops the joke: `office` for remote workers, `home` for office workers, `ai` for people who never use AI, an unticked job item. So tag a joke only with what it needs: one tagged both `office` and `home` would only reach hybrid workers. A joke that mentions AI needs the `ai` tag.
- Quips don't quote survey figures ("a quarter of office workers…"). Real statistics go in the `research:` comment, so a random number never looks like a survey result.
- **When the label is "times", `short` is the whole headline.** The slide shows only "412 / times you asked “Can you hear me?”", never the lead. So write it as a clause that says who did what ("times your video froze mid-sentence"), not a coined noun ("mid-sentence freezes").
- If `min` is 1 or less, give `short` both forms, `['forgotten charger', 'forgotten chargers']`, or the card says "1 forgotten chargers".
- **`since: <version>`: required for every joke added after a release** (see "Random, but shareable"). Bump `CONTENT_VERSION` in `en.js` and give the new jokes `since` with the new number. Otherwise every link shared so far gets reshuffled.

Run `node --test` afterwards. It renders every quip at the edges of its range and checks that links shared before still replay exactly.

## Random, but shareable

A wrap is one 32-bit seed, written as a short code in the URL (`#w=k3j9x2`; `?w=` works too). Every random choice derives its own sub-stream from `hash(seed, key)`. Examples:

- which stats appear: each ranked by `hash(seed, stat.id)`
- each value: `hash(seed, stat.id + ':v')`
- each quip: `hash(seed, stat.id + ':q')`

**Content versions keep shared links stable.** Each link carries `&v=<version>`. A link with no `v` dates from the first release and counts as version 1. The generator only draws from items whose `since` is at most that version. So new jokes never reshuffle old links: `tests/fixtures/v1-live-stats.json` pins 400 links from the first release, `v2-live-wraps.json` and `v3-live-wraps.json` pin 600 each from the later ones, and the tests check every one still shows the same jokes, numbers and quips. Before a release, pin the live version the same way.

**What still changes an old link:**
- Editing or removing a joke it shows.
- Logic fixes that apply to every version, like the subject cap (about 1% of old links got a different persona or phrase).

**The link's parameters:**

| Parameter | Meaning |
|---|---|
| `w` | the wrap |
| `p` | survey answers |
| `v` | content version |
| `c` | the summary card's colour: blue, yellow, red, green, pink or paper |

The optional name on the summary card is never part of the link. It stays in the visitor's own tab.

Numbers are always formatted as en-US, so the sender and the recipient see identical text.

## Wrapped-style slides

Besides the joke slides, each wrap parodies three of these six year-in-review sections. The three are picked at random, and one slots in after every second joke:

| Format | Example |
|---|---|
| Top percent | "You're in the top 0.4% of “Can you hear me?” askers worldwide". Uses a `badge` from one of the wrap's jokes. |
| Top work genres | 1. Calendar Tetris 2. Passive-aggressive email 3. Spreadsheet noir |
| Top collaborator | Notetaker (AI), a coworker from the call, you, the office printer or the coffee machine |
| Work age | "58 years old, professionally" plus a quip |
| Meeting aura | two named colours with swatches, e.g. Muted Grey: your best points were made on mute |
| Most-replayed meeting | “Weekly sync”: cancelled 31 times, rescheduled 32 |

The pools live in `wrappedFormats` in [`docs/js/content/en.js`](docs/js/content/en.js). How many formats each wrap gets is set by `WRAPPED_SLIDES_PER_WRAP`. Pool items can carry `tags`, so the survey answers apply to them too (no AI collaborator for "never AI").

## Customised wraps (`/custom/`)

The main page is fully random. **`/custom/`** is a "mandatory pre-meeting survey" with up to nine questions. It isn't linked from the main page. It then starts a wrap tailored to the answers:

| Question | What it changes |
|---|---|
| Where did you mostly work? (office, hybrid, remote) | Remote drops `office` and `commute` jokes and favours video-call jokes. Office favours office jokes; hybrid favours commute jokes. |
| How full was your calendar? (a few, a lot, wall-to-wall) | Numbers for `meetings` jokes come from the bottom, middle or top third of their range. Wall-to-wall also makes meeting jokes more likely. |
| Do you manage people? | Raises the meetings band one step and favours `manager` jokes. |
| How much did you use AI? (never, sometimes, all day) | "Never" drops `ai` jokes and AI phrases. "Sometimes" and "all day" use the low and high thirds of AI ranges. The "Parts of your job AI can't do" score (25–90%) lands in the high, middle or low third. |
| Who else attends your calls from home? (nobody, pets, small humans, the full cast). Hybrid and remote only. | Pet, kid and doorbell jokes, or none of them. |
| How loud is your inbox? (a gentle hum, constant pinging, a slot machine) | Bands the email and chat jokes; "slot machine" makes them more likely. Unlocks pings and window switches (Microsoft: one ping every 2 minutes). |
| Where does your team live? (down the hall, a few time zones, the sun never sets) | Time-zone jokes, or none. 30% of meetings span time zones (Microsoft). |
| How long have you been here? (still finding the toilets, I know where things are, I am the documentation) | Newcomer or veteran jokes and personas. Median tenure is 4.1 years (BLS). |
| Part of your job (checkboxes) | Every unticked item drops its jokes: spreadsheets, slides, slow tool, travel, printer, coffee. |

The answers also make matching personas three times as likely, e.g. ticking spreadsheets favours The VLOOKUP Whisperer.

**How the answers travel:**
- They're encoded in the link as `&p=`:
  - **Version 1** (7 characters): workplace, meetings, manager, AI, and a two-character bitmask for the checkboxes.
  - **Version 2** (11 characters): the same, plus inbox, home, team and tenure. Version-1 codes still work; their newer answers count as "not asked".

  A shared tailored link therefore replays exactly, with "Tailored to: …" in the lobby.
- The summary slide offers two ways to a new wrap: a fully random one, or a tailored one via the survey. On your own tailored wrap, the survey opens with your previous answers filled in (`custom/#p=…`). Button labels live in `NEXT_WRAP_LABELS` in `docs/js/app.js`.
- An unknown or broken `p` is ignored, which gives the normal random wrap.
- Nothing is sent anywhere: the answers only exist in the URL fragment.

**Safety nets:**
- If the answers rule out so much that fewer than 7 jokes are left, the remaining slots are filled from the excluded ones.
- Every unanswered question is marked inline ("Mandatory, unfortunately.") instead of a browser bubble.

**Tags.** Each joke's `tags` decide what the survey acts on. The primary tag goes first, because the first tag with a band picks the band. The tags are:
- `meetings`, `video`, `office`, `commute`, `manager`, `ai`, `chat`
- from the newer questions: `home`, `pets`, `kids`, `timezones`, `newbie`, `veteran`
- the checkbox items: `spreadsheets`, `slides`, `tool`, `travel`, `printing`, `coffee`
- `email`
- `general`, for jokes the survey shouldn't touch

Personas and phrases can carry tags too. Survey logic lives in [`docs/js/profile.js`](docs/js/profile.js).

## Where the ranges come from

Every number is random, but each range was set from real surveys and studies, so the jokes land as "oh no, that's probably true". The full derivations sit in `research:` comments next to each stat in `en.js`. The page never shows these sources, so random numbers are never passed off as a survey's findings.

| Stat | Range | Main source |
|---|---|---|
| Minutes in meetings | 8,000–61,000 | [Atlassian](https://www.atlassian.com/time-wasting-at-work-infographic), [Doodle 2019](https://doodle.com/en/resources/research-and-reports-/the-state-of-meetings-2019/) |
| Minutes talking on mute | 5–200 | [Zoom user survey](https://www.zoom.com/en/resources/zoom-user-survey/) (estimate) |
| "Can you hear me?" | 75–900 | [Owl Labs via IT Brief](https://itbrief.co.uk/story/uk-workers-lose-meeting-time-to-hybrid-tech-glitches) (estimate) |
| "Can you see my screen?" | 15–200 | [Zoom data via IT Brief](https://itbrief.com.au/story/tuesday-busiest-day-for-zoom-calls-and-other-insights) (estimate) |
| On time for meetings | 85–98% | [Read.ai via Gigazine](https://gigazine.net/gsc_news/en/20220427-read-meeting-metrics) |
| "Per my last email" | 5–120 | [Preply 2023](https://preply.com/en/blog/passive-aggressive-workplace-emails) (estimate) |
| Reply-alls | 200–1,700 | [Microsoft Research](https://microsoft.com/en-us/research/uploads/prod/2017/04/sigir17a.pdf) (estimate) |
| Slides built | 100–2,000 | Gruwez & Vanseer 2014 |
| #N/A errors | 50–2,500 | [Panko](https://arxiv.org/pdf/0802.3457), [Empower 2025](https://www.empowersuite.com/hubfs/Marketing/Downloads/Office%20Study/Office%20Study%202025/2025-office-study-empower-en.pdf) (estimate) |
| Waiting for tools to load | 2,000–10,800 min | [Sharp/Oxford Economics](https://www.insurancejournal.com/news/international/2017/04/20/448425.htm) |
| Password resets | 1–12 | [Specops](https://specopssoft.com/blog/save-money-self-service-password-resets/) |
| Coffee spilled | 25–800 ml | estimate from laptop-spill and coffee-consumption surveys |
| Adapter hunts | 2–25 | [Owl Labs 2025](https://resources.owllabs.com/blog/2025-meeting-problems) (estimate) |
| Pages scrolled | 5,000–150,000 | estimate; the "300 feet a day" claim has no primary study |
| AI rewrite requests | 100–1,500 | [OpenAI/NBER](https://openai.com/index/how-people-are-using-chatgpt/) (estimate) |
| Emails written by AI | 5–70% | [ZeroBounce 2025](https://www.marketingprofs.com/charts/2025/53844/how-ai-is-used-for-workplace-emails-study-zerobounce) (estimate) |
| Please/thank you to a chatbot | 70–3,000 | [TripleTen 2026](https://tripleten.com/blog/posts/ai-direction-deficit-2026) (estimate) |
| Prompting 5-minute tasks | 400–2,700 min | [Hostinger](https://hostinger.com/blog/ai-prompt-anxiety-study) |
| Made-up sources | 2–60 | [Walters & Wilder, Sci Rep 2023](https://www.nature.com/articles/s41598-023-41032-5) (estimate) |
| AI pilot projects | 1–8 | [MIT NANDA via Fortune](https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/) |
| IT tickets | 2–16 | [MetricNet 2023](https://www.brighttalk.com/resource/core/447335/benchmarking-roundup---summary-of-2023-service-and-support-benchmarks-v3_954461.pdf) |
| Days in the office fridge | 4–90 | [Go-Assist via The Ladders](https://www.theladders.com/career-advice/office-fridges-cleaned-93-days) |
| Chance AI could do your job | 10–75% | [Eloundou et al.](https://arxiv.org/abs/2303.10130), [ILO 2025](https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure) |

The remaining stats (calendar, hot-desking, chat, buzzwords, badges, expenses, training, cameras and so on) are documented the same way in `en.js`.

## Credits

**Photos** (participants' virtual backgrounds), from [Unsplash](https://unsplash.com/?utm_source=corporate_wrapped&utm_medium=referral). Downloaded through the Unsplash API and self-hosted. The page credits whichever photos are on screen.

| Photo | Photographer |
|---|---|
| Home office | [Minh Pham](https://unsplash.com/@minhphamdesign) ([photo](https://unsplash.com/photos/macbook-pro-on-brown-wooden-table-IisDPFNUS4k)) |
| Bookshelf | [Vladimir Mokry](https://unsplash.com/@vmokry) ([photo](https://unsplash.com/photos/books-on-shelf-G-4wX5tZNuE)) |
| Beach | [Lopez Robin](https://unsplash.com/@lopezrobin) ([photo](https://unsplash.com/photos/sandy-beach-with-turquoise-ocean-apax4M-4kFI)) |
| Boardroom | [Benjamin Child](https://unsplash.com/@bchild311) ([photo](https://unsplash.com/photos/oval-brown-wooden-conference-table-and-chairs-inside-conference-room-GWe0dlVD9e0)) |
| Desk lamp and plant | [Samantha Gades](https://unsplash.com/@srosinger3997) ([photo](https://unsplash.com/photos/white-desk-lamp-beside-green-plant-BlIhVfXbi9s)) |
| City view | [Gavin](https://unsplash.com/@gavinn_l) ([photo](https://unsplash.com/photos/a-view-of-a-city-from-a-high-rise-building-7BZDLPTljew)) |
| Living room | [Patrick Perkins](https://unsplash.com/@patrickperkins) ([photo](https://unsplash.com/photos/gray-fabric-loveseat-near-brown-wooden-table-3wylDrjxH-E)) |
| Mountain lake | [Roberto Nickson](https://unsplash.com/@rpnickson) ([photo](https://unsplash.com/photos/calm-mountain-lake-reflecting-snowy-peaks-vZ1JAXUO3-0)) |

**Font:** [Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type, SIL Open Font License 1.1 ([`docs/fonts/OFL.txt`](docs/fonts/OFL.txt)).

The internal tool names, coworker names, "Hallucinate & Partners" and the "Global Synergy Outlook 2026" are invented.

## Deploying to GitHub Pages

The site is published from the `docs/` folder at the custom domain in [`docs/CNAME`](docs/CNAME). This order avoids a window in which someone else could claim the subdomain:

1. **Create the repo and push.** Create a public GitHub repository (Pages on private repos needs GitHub Pro or higher) and push `main`.
2. **Turn on Pages.** In the repo, go to **Settings → Pages → Build and deployment**. Choose Source **Deploy from a branch**, branch `main`, folder `/docs`.
3. **Verify the domain.** In the `org-cmprinho` organization settings, go to **Pages → Add a domain**, enter `by-benny.de`, and add the TXT record GitHub shows at your DNS provider.
4. **Set the custom domain.** In the repo's **Settings → Pages**, the custom domain should read `wrapped.by-benny.de` (picked up from `docs/CNAME`). If it doesn't, enter it.
5. **Add DNS.** At the DNS provider for `by-benny.de`, add a `CNAME` record from `wrapped` to `org-cmprinho.github.io` (the repo lives in the org, so it’s the org’s address).
6. **Turn on HTTPS.** Once the DNS check passes, tick **Enforce HTTPS**. The option can take up to 24 hours to appear.

Before sharing widely, open the link from a work laptop. Some corporate web filters block new or uncategorised domains.

## Regenerating the link-preview image

`docs/og.png` is a 1200×630 screenshot of `docs/og-card.html`. After changing the card, serve the site and screenshot the page at exactly 1200×630, for example with Playwright:

```bash
npx playwright screenshot --viewport-size=1200,630 http://localhost:8000/og-card.html docs/og.png
```
