# Customised wraps via `/custom/`: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A survey at `/custom/` whose answers tune which jokes appear and which band each number is drawn from, carried in the share link as `&p=`.

**Architecture:**
- A pure `profile.js` turns answers into a 7-character code and into generation rules: excluded tags, weight boosts, value bands and a replaceability band.
- `generateWrap(seed, content, profile)` applies those rules using the same per-stat streams as today, so links without a profile are unchanged.
- A static survey page encodes the answers and redirects to `/#w=…&p=…`.

**Tech stack:** plain ES modules, `node:test`, and static HTML on GitHub Pages.

**Spec:** `specs/2026-12-02-custom-survey-design.md`

## Global constraints

- **No commits:** the user said "Not yet". Skip every commit step.
- **Python:** only via `uv`/`uvx`.
- **Old links:** links without `p` must render exactly as before. Golden fixture: `tests/fixtures/golden-wraps.json`, captured before any change.
- **Pool size:** a profile never yields fewer than `STATS_PER_WRAP` (7) stats. Missing slots are filled from the excluded pool, still respecting `MAX_PER_TOPIC`.
- **Bands:** `low` = [min, min + ⅓·span], `mid` = [min + ⅓·span, min + ⅔·span], `high` = [min + ⅔·span, max].
- **Privacy:** nothing personal is collected. Answers live only in the URL fragment.
- **Copy:** sentence case, no all-caps labels, no "→" in buttons.

## Review focus

1. A garbage or old-version `p` (e.g. `p=zzz`, `p=2…`) gives the normal random wrap, never an error. → Task 1, `decodeProfile` tests.
2. The most restrictive profile (remote, no AI, no checkboxes) still shows 7 stats and a top 5 of phrases. → Task 2 test.
3. Sharing a tailored wrap: the recipient sees the same wrap and the "Tailored to" line. Their "Get my own wrap" goes to the survey. → Task 3 browser check.
4. "New wrap" on a tailored wrap keeps the answers. → Task 3 browser check.
5. Opening `/custom` without the trailing slash still loads the page. GitHub Pages and http.server both redirect. → Task 3 browser check.

---

### Task 1: Profile codec

**Files:**
- Create: `docs/js/profile.js`
- Test: `tests/profile.test.js`

**Interfaces:**
- **Produces, option lists:**
  - `WORKPLACES = ['office','hybrid','remote']`
  - `MEETINGS = ['few','lots','wall']`
  - `AI_USE = ['never','some','heavy']`
  - `JOB_ITEMS = ['spreadsheets','slides','tool','travel','printing','coffee']`
- **Produces, functions:**
  - `encodeProfile(answers) → string`. `answers = { workplace, meetings, manager: boolean, ai, job: string[] }`. The code is 7 characters: `'1'` + workplace index + meetings index + manager 0/1 + ai index + the job bitmask in base36, padded to 2.
  - `decodeProfile(code) → answers | null`
  - `profileRules(answers) → { exclude: Set, boost: Map<tag, number>, bands: Map<tag, 'low'|'mid'|'high'>, replaceBand }`
  - `describeProfile(answers) → string`

- [ ] **Test:** round-trip all 3·3·2·3·64 combinations.
- [ ] **Test:** `decodeProfile` returns null for `''`, `'zzz'`, `'2000000'` (wrong version), `'1300000'` (index out of range) and `'10000zz'` (mask above 63).
- [ ] **Test:** `profileRules`:
  - remote excludes `office`
  - "never" AI excludes `ai`
  - unticked job items are excluded
  - meetings `few`/`lots`/`wall` map to `low`/`mid`/`high`
  - `manager` raises the meetings band one step (capped at `high`) and boosts `manager` ×2
  - AI use maps to replaceability band `low`/`mid`/`high`
- [ ] **Test:** `describeProfile` gives e.g. "hybrid work, wall-to-wall meetings, managing people, AI all day".
- [ ] Implement, then run `node --test`. Expected: all pass.

### Task 2: Tags and profile-aware generation

**Files:**
- Modify: `docs/js/content/en.js`. Add `tags` to every stat, to the personas, and to the AI, office, printing and commute phrases. Phrases become strings or `{ text, tags }`.
- Modify: `docs/js/wrap.js`. Signature: `generateWrap(seed, content = defaultContent, profile = null)`.
- Test: `tests/profile.test.js`, `tests/content.test.js`

**Interfaces:**
- **Consumes:** `profileRules` from Task 1.
- **Produces:** wrap fields `profile` (code or null) and `tailoredTo` (string or null).

**Tag vocabulary:** `meetings`, `video`, `office`, `commute`, `manager`, `ai`, `spreadsheets`, `slides`, `tool`, `travel`, `printing`, `coffee`, `email`.
- Put the primary tag first: the first tag with a band rule decides the band.
- `ai-summaries` is tagged `meetings`, not `ai`, because it's other people's AI.

**Generation rules:**
- **Weights:** a stat's weight is its base weight times the boosts of all its tags.
- **Ranking keys** stay `stat:${id}`.
- **Values:** drawn from the band using the same `:v` stream.
- **Personas:** excluded if any of their tags is excluded, and weighted ×3 if they share a boosted or ticked tag. Fall back to all personas if none is left.
- **Phrases:** excluded by tags, with the fallback to the full pool if fewer than 5 remain. The rank id stays the phrase text.

- [ ] **Test:** `generateWrap(seed)` deep-equals each golden fixture. Write this first; it passes now and must keep passing.
- [ ] **Test:** across 2,000 seeds:
  - remote never shows `office` stats
  - "never" AI never shows `ai` stats or AI phrases
  - `wall` puts every `meetings`-banded value in the top third
  - replaceability sits in the band
- [ ] **Test:** the most restrictive profile still gives 7 stats with at most 2 per topic, and 5 phrases.
- [ ] **Test:** the same seed and profile give an identical wrap.
- [ ] **Test (content):** every stat has a non-empty `tags` array drawn from the vocabulary.
- [ ] Implement, then run `node --test`. Expected: all pass, including the golden test.

### Task 3: Survey page and app wiring

**Files:**
- Create: `docs/custom/index.html` (uses `../styles.css` and `../js/survey.js`)
- Create: `docs/js/survey.js`
- Create: `docs/js/session.js`: `ownCodes()`, `rememberOwn(code)`, moved out of `app.js`
- Modify: `docs/js/app.js`:
  - read `p` from the hash or query and pass it to `generateWrap`
  - write `#w=…&p=…`
  - the lobby shows "Tailored to: …"
  - **New wrap** keeps the profile
  - **Get my own wrap** on a shared tailored wrap goes to `custom/`
- Modify: `docs/styles.css`: survey styles (radio pills, checkbox chips, fieldsets)

**Survey copy:**
- **Title:** "Mandatory pre-meeting survey"
- **Intro:** "Takes 2 minutes. Took everyone else 9."
- **Questions:**
  1. "Where did you mostly work in 2026?" In the office / Hybrid / Remote
  2. "How full was your calendar?" A few meetings a week / A lot of meetings / Wall-to-wall, back-to-back
  3. "Do you manage people?" Yes / No
  4. "How much did you use AI at work?" Never / Sometimes / All day, every day
  5. "Which of these were part of your job?" (checkboxes) Spreadsheets / Slide decks / A slow internal tool / Business travel and expense reports / The office printer / Coffee or tea at my desk
- **Submit button:** "Submit and join the call"
- **Note:** "Anonymous, for real: your answers only shape your made-up numbers and travel in your share link."
- **Validation:** radios are `required`, so native validation applies.

- [ ] Implement.
- [ ] Browser check, desktop and mobile:
  - submit the survey and land in the lobby with "Tailored to"
  - reload gives the identical wrap
  - **New wrap** keeps `p`
  - a shared tailored link shows "their 2026" and **Get my own wrap** goes to `custom/`
  - `/custom` without the slash loads
  - submitting with nothing chosen shows the browser's required-field message
  - no console errors

### Task 4: Docs

- [ ] README section "Customised wraps (`/custom/`)": what the questions change, the profile code, and how to add a tag.
- [ ] Run `node --test` one last time. Expected: all pass.
