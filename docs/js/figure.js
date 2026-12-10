// The small picture of a number on a stat slide, worked out from the joke's own
// range, so it needs no new randomness and every existing link keeps its numbers.

// Ranges up to this many get one square per unit.
export const BLOCKS_MAX = 40;

// `def` is the joke as written in content (min, max, format, scale);
// `value` is this wrap's number for it.
export function figureFor(def, value) {
  if (def.format === 'percent') return { kind: 'waffle', filled: Math.min(100, Math.max(0, Math.round(value))) };
  if (def.max <= BLOCKS_MAX) return { kind: 'blocks', count: value };
  const scale = def.scale === 'log' ? Math.log : (v) => v;
  const raw = (scale(value) - scale(def.min)) / (scale(def.max) - scale(def.min));
  const position = Math.min(1, Math.max(0, raw));
  return { kind: 'range', min: def.min, max: def.max, position, caption: rangeCaption(position) };
}

// "Top 12% of the office" for the upper half, "Bottom 30% of the office" below it.
export function rangeCaption(position) {
  const share = position >= 0.5 ? 1 - position : position;
  const percent = Math.min(99, Math.max(1, Math.round(share * 100)));
  return `${position >= 0.5 ? 'Top' : 'Bottom'} ${percent}% of the office`;
}

// "Top 0.9%" is one person in 111.
export const oneIn = (percent) => Math.round(100 / percent);
