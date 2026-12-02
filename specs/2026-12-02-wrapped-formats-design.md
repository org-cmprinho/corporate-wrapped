# Wrapped-style slides and 12 more jokes: design and task list

Approved by the user on 2026-12-02: "Definitely the wrapped styles should be in there… Add all jokes, we can pick from them at random if needed. So that each distinct profile doesn't always produce the 100% same set."

## Intent

Make the wrap feel more like a real year-in-review by parodying Wrapped's own sections, and widen the joke pool. Variety matters: two wraps with the same survey answers should still differ.

## What gets built

**12 new stats** in `en.js`, with ranges to be replaced by researched ones:

| Joke | Topic |
|---|---|
| "30-minute meetings for 10 minutes of content" | calendar |
| "I hope this email finds you well" | email |
| "colleagues now come to you about {tool}" | tools |
| "Thrilled to announce" | linkedin |
| "I'll keep it brief" | buzzwords |
| "Focus time" moved | calendar |
| "Sorry for the late reply" | email |
| things you nodded at without hearing | calls |
| unread emails on 31 December | inbox |
| AI summary of a three-line email | ai |
| "let's not reinvent the wheel" | buzzwords |
| "is typing…" that vanished | chat |

**6 Wrapped-style slide formats.** Each wrap gets `WRAPPED_SLIDES_PER_WRAP = 3`, ranked by `hash(seed, 'format:<id>')` and weighted by the profile:

| Format | What it shows |
|---|---|
| `top-percent` | "You're in the top 0.4%" + a `badge` line from one of this wrap's stats. Eligible only if a chosen stat has `badge`. Percent 0.1–4.9, one decimal. |
| `top-genres` | 3 distinct work genres from a tagged pool |
| `top-collaborator` | one tagged template: notetaker (`ai`), coworker, yourself, printer (`printing`) |
| `work-age` | a big number from 44–71, plus a quip |
| `meeting-aura` | 2 distinct named colours with swatches and a one-line reading each, from a tagged pool |
| `on-repeat` | most-replayed meeting: a name, cancelled 8–40 times, rescheduled = cancelled + 1–6 |

**Placement:** intro, s1, s2, F1, s3, s4, F2, s5, s6, F3, s7, top 5, persona, summary. That's 14 slides.

**Profiles:**
- Format pools respect tags: excluded tags drop items, and favoured tags make items 3× more likely.
- The `on-repeat` format is tagged `meetings`.

**Variety:** a test proves that 300 seeds with one fixed profile give at least 250 distinct joke sets and at least 15 of the 20 possible format combinations.

## Rulings

- **Golden fixtures are regenerated.** Adding stats and formats legitimately changes untailored wraps. No links exist in the wild yet (nothing is deployed), so the stability promise starts at first deploy.
- **The badge appears only on its own slide,** not on the stat slide or the summary. That keeps the summary short enough for mobile.

## Tasks

1. **Tests first:**
   - extend `allText` in `tests/wrap.test.js` to cover format text
   - format invariants (count, distinct kinds, ranges, references)
   - a variety test
   - a never-AI test for formats
   - content validity for the new pools

   Watch them fail.
2. **New content:** add the 12 stats and the format pools with `badge` lines in `en.js`.
3. **Generator:** add `wrappedSlides` to `generateWrap`.
4. **Rendering:** add slide renderers to `app.js` (placement, themes by slide position) and styles for genres, collaborator, aura swatches and on-repeat.
5. **Fixtures:** regenerate the golden fixtures, then run the suite.
6. **Ranges and docs:** apply the researched ranges, update the README, and check desktop and mobile in the browser.
