# Round 3: four new questions, logic fixes, design pass

The user picked these items on 2026-12-03 from the design review (Fable) and the customization research (Fable):

- **Design:** core visual fixes, inline survey validation, "skip to my own" for shared links, lobby as a real pre-join screen.
- **Logic:** the summary shows the most telling numbers; quips respect the answers; no topic repeats; the AI score is inverted.
- **Questions:** inbox loudness, call co-stars, team spread, tenure.
- **Features:** summary-card colour, name on the card.

Not this round: compare mode, spicy mode.

## Survey v2 (profile code)

- **Code layout:** version `'2'`, then workplace, meetings, manager, AI, the job mask (2 base36 chars), inbox (0–2), home (0–3, or 4 = not asked), team (0–2), tenure (0–2). That's 11 characters.
- **Old links:** `decodeProfile` still accepts v1 codes. Their new answers become `null`, which means "no effect", so old links render exactly as before.
- **New answers in `answers`:** `inbox: 'hum'|'pinging'|'slot'`, `home: 'nobody'|'pets'|'kids'|'cast'|null`, `team: 'hall'|'zones'|'sun'`, `tenure: 'new'|'settled'|'documentation'`.

**Rules:**

| Answer | Effect |
|---|---|
| inbox `hum` / `pinging` / `slot` | Band `email` and `chat` low / mid / high. `slot` also boosts `chat` and `email` ×2. |
| home `nobody` | Exclude `home` jokes. |
| home `pets` / `kids` | Favour `pets` / `kids`, exclude the other. |
| home `cast` | Favour both. |
| home `null` (office workers, or v1 links) | No effect. Office workers also exclude `home` through `workplace=office`. |
| team `hall` | Exclude `timezones`. |
| team `zones` / `sun` | Band `timezones` mid / high. `sun` also boosts `timezones` and `video` ×2. |
| tenure `new` | Favour `newbie`, exclude `veteran`. |
| tenure `documentation` | Favour `veteran`, exclude `newbie`. |
| tenure `settled` | Exclude both. |

- **Survey page:** the co-stars question appears only when workplace is hybrid or remote. Otherwise it's skipped and encoded as 4.

## New content

New tags: `chat`, `home`, `pets`, `kids`, `timezones`, `newbie`, `veteran`.
- `status-green`, `quick-question` and `typing-vanished` are retagged `chat`.

New stats (researched ranges, see Fable report; estimates marked in comments):

| Stat | Range | Tags | Note |
|---|---|---|---|
| `pinged` | 20,000–90,000 | `chat`, `email` | Microsoft WTI: one ping every 2 minutes |
| `window-switches` | 150,000–400,000 | `chat` | HBR: about 1,200 toggles a day |
| `just-seeing-this` | 40–300 | `chat` | |
| `pet-cameo` | 20–150 | `home`, `pets`, `video` | |
| `doorbell` | 10–90 | `home`, `video` | |
| `small-colleague` | 15–200 | `home`, `kids`, `video` | |
| `timezone-maths` | 100–900 | `timezones` | |
| `odd-hours-calls` | 10–120 | `timezones`, `video` | |
| `where-do-i-find` | 60–500 | `newbie` | |
| `we-tried-that` | 20–150 | `veteran` | |

New personas: The Time-Zone Juggler (`timezones`), The Pet Co-Host (`pets`), The Institutional Memory (`veteran`), The Eager Newcomer (`newbie`).

New genres: "Notification jazz" (`chat`), "Timezone trance" (`timezones`), "Doorbell disco" (`home`).

## Logic fixes

- **Quip tags:** a quip may be `{ text, tags }` (or `{ fn, tags }`). Quips with excluded tags are skipped, with a fallback to all quips. The quip index is chosen among the fitting ones. Plain-string quips keep today's behaviour, and untailored wraps are unchanged.
  - The printer quip on `ai-polite` gets tagged `printing`.
- **Subjects:** stats, personas, phrases and genres may carry a `subject`, e.g. `adapter`, `charger`, `printer`, `deck`, `chatbot`. A subject appears at most twice per wrap. The count covers the stats shown, the top-percent badge stat (which counts as a second mention of its stat's subject), the persona, the top 5 phrases and the genres.
  - Stats are chosen first. The other pools skip candidates whose subject is already at 2, with a fallback.
- **Inverted AI score:** shown as "Parts of your job AI can't do: N%", with N in 25–90. Internally this is `100 − could`, so "never" users get the high band. The quips stay as they are; they fit both framings.
- **Summary picks:** `wrap.summaryStatIds` holds the 3 stats with the highest position in their own range (log-aware), with favoured tags breaking ties. They're shown in slide order.

## Summary card

- **Colour:** the `c` link parameter takes one of `blue`, `yellow`, `red`, `green`, `pink`, `paper`. The default is the wrap's next theme. A picker of 6 swatches on the summary slide calls `replaceState` to update the link.
- **Name:** an optional text input ("Add your name for the screenshot"). It's rendered on the card only, never put in the URL, and kept in `sessionStorage` per tab.
- **Layout:** a loud theme; a big job title, persona and stats; `wrapped.by-benny.de` printed in the card footer. The actions (share, colour, name, next wraps) sit below the card area.

## Design fixes (from the review)

1. **Short viewports:** a `max-height: 500px` query lets the summary scroll, drops the footer and shrinks the type minimums.
2. **Big numbers:** cap about 58cqh for numbers of 3 characters or fewer. On desktop wider than 760px, the quip goes in a right-hand column.
3. **Number-first layout:** stats whose label is a bare count (`['time','times']`) render as big number, then `short` as the label, with no lead.
4. **Mobile tiles:** 76px tall, with two-line statuses.
5. **Survey validation:** `novalidate`. On submit, unanswered fieldsets get `aria-invalid` and an in-voice message ("Mandatory, unfortunately."), and the page scrolls to the first one with a margin.
6. **Shared lobby:** a secondary line under Join, "Or skip theirs: Surprise me / Make it about me".
7. **Lobby pre-join:**
   - Fake mic and camera toggles under the preview. Camera off hides the photo; mic off makes you join muted.
   - The meeting line is promoted above the button.
   - Credits move to the lobby and the leave dialog. In the call, they sit behind a small "Photo credits" button. Credits must always stay reachable, which Unsplash attribution requires.
8. **Citation:** padded to a 44px tap target.
9. **Left-third tap zone:** shows a back cursor.
10. **Small fixes:**
    - "of 11" becomes "of 14" in og-card and 404, and `og.png` is regenerated
    - the top percent drops a trailing ".0"
    - aura swatches skip the current theme's colour
    - the mute pill moves above the toolbar, clear of the slide footer
    - quotes are consistent: leads get smartQuotes too
11. **Screen readers:** the confidential line gets `aria-hidden`, and `#screen` gets `role="region"` with an `aria-label`.

## Tests

- v2 round-trip (all combinations of the new fields on a few base answers), v1 compatibility, and rejection of bad codes.
- **Rules for the new answers:**
  - never-AI still clean
  - an office worker gets no `home` jokes
  - `hall` gets no `timezones` jokes
  - tenure excludes the opposite tag
- Quip tags: a remote worker with the printer unticked never sees "printer" in a quip.
- Subject cap: no subject appears more than twice in a wrap, across 3,000 seeds.
- Summary ids: there are 3, all among `stats`, and they're the top 3 by range position.
- Inverted AI score: 25–90, and "never" lands in the top third.
- `readLink`/`linkHash` carry `c`, and an invalid `c` is ignored.
- Snapshots: untailored wraps change (subjects and summary), so they're regenerated with a ruling. The site is live, so the change is checked to keep each link's joke set and numbers, where possible.
