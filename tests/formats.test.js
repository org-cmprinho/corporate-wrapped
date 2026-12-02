import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';
import { JOB_ITEMS } from '../docs/js/profile.js';

const SEEDS = Array.from({ length: 3000 }, (_, i) => (i * 2654435761 + 99) >>> 0);
const KINDS = ['top-percent', 'top-genres', 'top-collaborator', 'work-age', 'meeting-aura', 'on-repeat'];
const NEW_STATS = [
  'meeting-padding', 'finds-you-well', 'accidentally-important', 'thrilled-to-announce', 'keep-it-brief', 'focus-moved',
  'sorry-late-reply', 'nodded', 'unread-emails', 'ai-summary-short', 'reinvent-wheel', 'typing-vanished',
];

import { formatTexts } from './helpers.js';

test('the 12 new jokes are in the pool', () => {
  const ids = new Set(content.stats.map((s) => s.id));
  for (const id of NEW_STATS) assert.ok(ids.has(id), `${id} missing`);
});

test('every wrap has three distinct Wrapped-style slides with valid content', () => {
  const statIds = (wrap) => new Set(wrap.stats.map((s) => s.id));
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed);
    const slides = wrap.wrappedSlides;
    assert.equal(slides.length, content.WRAPPED_SLIDES_PER_WRAP);
    assert.equal(new Set(slides.map((s) => s.kind)).size, slides.length);
    for (const slide of slides) {
      assert.ok(KINDS.includes(slide.kind), slide.kind);
      for (const text of formatTexts(slide)) {
        assert.equal(typeof text, 'string');
        assert.ok(text.length > 0);
        assert.doesNotMatch(text, /\{[^}]*\}|undefined|NaN|null|'/, `${slide.kind}: ${text}`);
      }
      if (slide.kind === 'top-percent') {
        assert.ok(statIds(wrap).has(slide.statId), 'badge must refer to a stat in this wrap');
        assert.ok(slide.percent >= 0.1 && slide.percent <= 4.9);
        // "2%", not "2.0%"; "0.4%" keeps its decimal.
        assert.match(slide.display, /^\d(\.[1-9])?%$/);
      }
      if (slide.kind === 'top-genres') assert.equal(new Set(slide.genres).size, 3);
      if (slide.kind === 'work-age') assert.ok(slide.age >= 44 && slide.age <= 71);
      if (slide.kind === 'meeting-aura') {
        assert.equal(slide.colours.length, 2);
        assert.notEqual(slide.colours[0].name, slide.colours[1].name);
        for (const c of slide.colours) assert.match(c.hex, /^#[0-9A-F]{6}$/i);
      }
      if (slide.kind === 'on-repeat') {
        assert.ok(slide.cancelled >= 8 && slide.cancelled <= 40);
        assert.ok(slide.rescheduled > slide.cancelled && slide.rescheduled <= slide.cancelled + 6);
      }
    }
  }
});

test('every format shows up', () => {
  const seen = new Set();
  for (const seed of SEEDS.slice(0, 500)) generateWrap(seed).wrappedSlides.forEach((s) => seen.add(s.kind));
  assert.deepEqual([...seen].sort(), [...KINDS].sort());
});

test('the same survey answers still give varied wraps', () => {
  const answers = { workplace: 'hybrid', meetings: 'lots', manager: false, ai: 'some', job: [...JOB_ITEMS] };
  const statSets = new Set();
  const formatSets = new Set();
  for (const seed of SEEDS.slice(0, 300)) {
    const wrap = generateWrap(seed, content, answers);
    statSets.add(wrap.stats.map((s) => s.id).sort().join());
    formatSets.add(wrap.wrappedSlides.map((s) => s.kind).sort().join());
  }
  assert.ok(statSets.size >= 250, `only ${statSets.size} distinct joke sets in 300 wraps`);
  assert.ok(formatSets.size >= 15, `only ${formatSets.size} distinct format combinations`);
});

test('the strictest answers still vary', () => {
  const answers = { workplace: 'remote', meetings: 'few', manager: false, ai: 'never', job: [] };
  const statSets = new Set();
  for (const seed of SEEDS.slice(0, 300)) statSets.add(generateWrap(seed, content, answers).stats.map((s) => s.id).sort().join());
  assert.ok(statSets.size >= 200, `only ${statSets.size} distinct joke sets in 300 wraps`);
});

test('people who never use AI see no AI in the Wrapped-style slides', () => {
  const answers = { workplace: 'office', meetings: 'wall', manager: true, ai: 'never', job: [...JOB_ITEMS] };
  for (const seed of SEEDS.slice(0, 1500)) {
    for (const slide of generateWrap(seed, content, answers).wrappedSlides) {
      for (const text of formatTexts(slide)) assert.doesNotMatch(text, /\bAI\b|chatbot|prompt/i, `${slide.kind}: ${text}`);
    }
  }
});

test('format pools are well-formed', () => {
  const f = content.wrappedFormats;
  assert.ok(f.genres.length >= 8);
  assert.ok(f.auraColours.length >= 5);
  assert.ok(f.collaborators.some((c) => !c.tags?.length), 'need an untagged collaborator template');
  assert.ok(f.workAge.quips.length >= 2);
  assert.ok(f.onRepeat.meetings.length >= 3);
  assert.ok(content.stats.filter((s) => s.badge).length >= 10, 'need stats with a badge line');
});

test('log-scale stats stay in range but are skewed towards the low end', () => {
  const logStats = content.stats.filter((s) => s.scale === 'log');
  assert.ok(logStats.length >= 3, 'expected log-scale stats');
  for (const stat of logStats) {
    const values = [];
    for (const seed of SEEDS) {
      const s = generateWrap(seed).stats.find((x) => x.id === stat.id);
      if (s) values.push(s.value);
    }
    assert.ok(values.length > 100, `${stat.id} too rare to check`);
    for (const v of values) assert.ok(v >= stat.min && v <= stat.max, `${stat.id}=${v}`);
    values.sort((a, b) => a - b);
    const median = values[Math.floor(values.length / 2)];
    assert.ok(median < stat.min + (stat.max - stat.min) / 4, `${stat.id} median ${median} is not skewed low`);
  }
});
