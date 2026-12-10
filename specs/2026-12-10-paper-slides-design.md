# Paper slides: calmer colour, fuller slides

## Why

Every slide was one saturated colour edge to edge, and the colour changed on every slide. That is hard on the eyes inside a dark video call. Each slide was also just a number and two short lines on an empty field.

Inspiration:
- Spotify Wrapped 2025 is mostly black and white and keeps strong colour "only for key moments".
- Spotify Wrapped 2024 keeps text on flat areas and uses the number itself as a shape.
- YouTube Recap uses clean cards made to be shared.

The user picked direction A from three mockups: paper with office-supply colour.

## Design

- **Paper.** Every slide except the summary card and the spreadsheet screen is grid paper with navy ink. It reads like a real deck being screen-shared.
- **Colour as objects.** The slide's colour (same rotation as before, so neighbours still differ) shows up only on objects:
  - the quip on a sticky note in that colour, with a strip of tape and a slight tilt;
  - a highlighter mark (the colour mixed 50% into the paper) behind the label or key title.
- **A picture of the number** on stat slides, chosen from the joke's range:
  - percentages: a 10 by 10 grid of squares, with that many filled in;
  - jokes whose range tops out at 40 or less: one square per unit;
  - everything else: a line from the joke's lowest to highest value, a "You" marker, and "Top 12% of the office" (or "Bottom 30% of the office"). Log-scale jokes are placed on a log scale.
- **Top 5 phrases:** each phrase gets a highlighter bar sized by how often it was said.
- **Top genres:** each genre sits on a strip of label-maker tape in the slide's colour.
- **Top percent:** a crowd of 100 squares with you as the one in colour, and "That's 1 in 111."
- **Title slides with a note** (intro, persona, top collaborator, work age, on repeat, top percent): on wide screens the note or picture gets its own right-hand column instead of trailing under the title.
- **Summary card:** stays fully coloured. It is the key moment and the card people share.
- **Spreadsheet screen:** unchanged; it already has its own look.
- **Phones:** the same pieces, stacked. On cards shorter than 560 px the picture hides and the note widens, so nothing reaches the footer.
- **404 page:** picks up the paper look with a red note.

## Non-goals

- No new jokes. Every existing link shows the same numbers, quips and order.
- No change to og.png.

## Constraints

- Text contrast of at least 4.5:1: ink on paper, ink on every highlighter tint, note text on every note colour (tested).
- No overflow at any size in the layout sweep (phones, tablets, laptops, desktops).
- Reduced motion keeps working; the count-up stays the only animation.

## Calls I made (the user can overrule)

- Paper `#F4F4F0` (a neutral printer white, not cream) with a faint navy grid.
- The intro slide's note is yellow; the meeting-aura slide joins the colour rotation.
- The range caption's wording: "Top N% of the office" / "Bottom N% of the office".
- The number stays navy; colour goes only on the note, the highlighter and the picture's "You" marker.
