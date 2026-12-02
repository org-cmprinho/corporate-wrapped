// Shared test helpers (not a test file: node --test only runs *.test.js).

// Every bit of text a Wrapped-style slide shows.
export function formatTexts(slide) {
  switch (slide.kind) {
    case 'top-percent': return [slide.lead, slide.display, slide.label];
    case 'top-genres': return slide.genres;
    case 'top-collaborator': return [slide.name, slide.text];
    case 'work-age': return [String(slide.age), slide.quip];
    case 'meeting-aura': return slide.colours.flatMap((c) => [c.name, c.meaning]);
    case 'on-repeat': return [slide.meeting, slide.quip];
    default: throw new Error(`unknown kind ${slide.kind}`);
  }
}
