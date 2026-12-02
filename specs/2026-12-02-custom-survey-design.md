# Customised wraps via a survey subpath: design

Approved by the user on 2026-12-02 ("Build it").

## Intent

The main page stays fully random. A separate address, `/custom/`, lets people answer a few questions first, so their wrap fits their actual job. The aim is a more personal, more recognisable wrap. The numbers stay random, just within plausible bands.

## Goals

- A survey page at `/custom/` (`docs/custom/index.html`), styled as a "Mandatory pre-meeting survey (takes 2 minutes, took 9)" in the call look, with all questions on one screen.
- **Questions:**
  1. Where you worked: office, hybrid or remote. Remote drops the office-only jokes (badge, desk hunting, fridge, printer, commute).
  2. Meetings per week: a few, a lot or wall-to-wall. Meeting numbers come from the bottom, middle or top third of their range.
  3. Do you manage people? Yes boosts meetings, OKRs and reorg jokes.
  4. AI at work: never, sometimes or all day. This scales the AI jokes and the replaceability score. "Never" removes most AI jokes.
  5. Checkboxes, "part of my job": spreadsheets, slide decks, a slow internal tool, business travel, printing, coffee or tea. Unticked items remove their jokes.
- **Persona:** the answers nudge it (e.g. spreadsheets → The VLOOKUP Whisperer).
- **Submitting:** goes to `/#w=<code>&p=<answers>`, the normal call flow. The lobby shows "Tailored to: …".
- **Sharing:** shared links carry the answers, so recipients see the identical wrap.

## Non-goals

- No link from the main page for now. That's a one-line addition later.
- No free-text answers or names. Nothing personal is collected, stored or sent anywhere.

## Anti-goals

- **Breaking old links:** links without `&p=` must produce exactly the wrap they did before.
- **Running out of jokes:** a profile must never leave the pool with fewer than 7 eligible stats. If it would, fall back to the unfiltered pool for the missing slots.

## Approaches considered

1. **Tags on each joke plus a profile passed to the generator (chosen).** Each stat gets tags. The profile excludes tags, boosts weights and picks a range band per tag. One generator, one share-link format.
2. **A separate hand-written joke list per answer combination.** Rejected: combinatorial and hard to maintain.
3. **Filtering only, with no number bands.** Rejected: the meetings and AI questions would then change nothing visible.

## Decided details

- **Profile code in the URL (`p`):** one character per question plus a bitmask for the checkboxes, base36, versioned, e.g. `p=1h2a3k`. An invalid `p` is ignored, which gives a fully random wrap.
- **Bands:** `low` = bottom third of the range, `mid` = middle third, `high` = top third. Stats with no band tag keep the full range.
- **Seeding:** bands reuse the stat's existing value stream, so the same seed and profile always give the same wrap.

## Left to the builder

- Exact tag names per stat, persona weights, and survey copy.
