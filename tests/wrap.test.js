import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as content from '../docs/js/content/index.js';
import { generateWrap, selectStats, compareDistance, renderStatWith, A4_METRES } from '../docs/js/wrap.js';
import { stream } from '../docs/js/rng.js';
import { formatTexts } from './helpers.js';

const SEEDS = Array.from({ length: 5000 }, (_, i) => (i * 2654435761) >>> 0);
const byId = new Map(content.stats.map((s) => [s.id, s]));

// Words that must never follow a bare "1".
const PLURAL_AFTER_ONE = /(^|[^\d.,])1 (times|minutes|hours|days|weeks|pages|slides|meetings|sources|managers|tickets|OKRs|projects|org charts|were|are)\b/;

function allText(wrap) {
  return [
    wrap.meetingTitle,
    wrap.jobTitle,
    wrap.persona.name,
    wrap.persona.description,
    wrap.replaceability.quip,
    ...wrap.stats.flatMap((s) => [s.lead, s.label, s.short, s.quip, s.display, s.badge].filter(Boolean)),
    ...wrap.topPhrases.map((p) => p.text),
    ...wrap.participants.flatMap((p) => [p.name, p.status]),
    ...wrap.wrappedSlides.flatMap(formatTexts),
  ];
}

test('the same seed gives an identical wrap; different seeds differ', () => {
  assert.deepEqual(generateWrap(12345), generateWrap(12345));
  assert.notDeepEqual(generateWrap(12345).stats, generateWrap(54321).stats);
});

test('appending a stat to the pool keeps existing wraps stable', () => {
  const extra = {
    id: 'zz-new-joke',
    topic: 'brand-new-topic',
    lead: 'You',
    label: 'things',
    short: 'things',
    min: 10,
    max: 20,
    quips: ['New.'],
  };
  const bigger = { ...content, stats: [...content.stats, extra] };
  let unchanged = 0;
  for (const seed of SEEDS.slice(0, 1000)) {
    const before = generateWrap(seed);
    const after = generateWrap(seed, bigger);
    if (after.stats.some((s) => s.id === extra.id)) continue; // the new joke made the cut
    assert.deepEqual(after, before);
    unchanged++;
  }
  assert.ok(unchanged > 700, `only ${unchanged} of 1000 wraps stayed stable`);
});

test('property checks across 5,000 seeds', () => {
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed);

    assert.equal(wrap.stats.length, content.STATS_PER_WRAP);
    assert.equal(new Set(wrap.stats.map((s) => s.id)).size, wrap.stats.length);

    const perTopic = {};
    for (const s of wrap.stats) perTopic[s.topic] = (perTopic[s.topic] ?? 0) + 1;
    for (const [topic, n] of Object.entries(perTopic)) {
      assert.ok(n <= content.MAX_PER_TOPIC, `${n} stats from ${topic} (seed ${seed})`);
    }

    for (const s of wrap.stats) {
      const def = byId.get(s.id);
      assert.ok(s.value >= def.min && s.value <= def.max, `${s.id}=${s.value} out of range`);
      if (def.format === 'percent') assert.match(s.display, /^\d{1,2}\.\d%$/);
      if (s.screen === 'spreadsheet') assert.ok(s.formula, `${s.id} has no formula`);
    }

    for (const text of allText(wrap)) {
      assert.equal(typeof text, 'string');
      assert.doesNotMatch(text, /\{[^}]*\}/, `leftover placeholder: ${text}`);
      assert.doesNotMatch(text, /\d\.\d{3,}/, `float artefact: ${text}`);
      assert.doesNotMatch(text, PLURAL_AFTER_ONE, `bad plural: ${text}`);
      assert.doesNotMatch(text, /\b0 (hours|days|of them)\b/, `zero quantity: ${text}`);
      assert.doesNotMatch(text, /undefined|NaN|null/, `broken text: ${text}`);
      assert.doesNotMatch(text, /'/, `straight quote: ${text}`);
    }

    const counts = wrap.topPhrases.map((p) => p.count);
    assert.equal(wrap.topPhrases.length, 5);
    assert.equal(new Set(wrap.topPhrases.map((p) => p.text)).size, 5);
    for (let i = 1; i < counts.length; i++) assert.ok(counts[i] < counts[i - 1]);

    assert.equal(wrap.participants.length, 3);
    assert.equal(wrap.participants.filter((p) => p.bot).length, 1);
    assert.equal(new Set(wrap.participants.map((p) => p.name)).size, 3);

    const r = wrap.replaceability.percent;
    assert.ok(r >= 10 && r <= 75);
  }
});

test('every stat can appear in a wrap', () => {
  const seen = new Set();
  for (const seed of SEEDS) for (const s of generateWrap(seed).stats) seen.add(s.id);
  for (const s of content.stats) assert.ok(seen.has(s.id), `${s.id} never appeared in 5,000 wraps`);
});

test('every quip renders cleanly at the edges of its range', () => {
  const rng = stream(1, 'edge-test');
  for (const stat of content.stats) {
    const edges = stat.format === 'percent' ? [stat.min, stat.max] : [stat.min, stat.min + 1, stat.max];
    for (const n of edges) {
      const xs = stat.x ? [1, Math.max(1, Math.floor(n))] : [null];
      for (const x of xs) {
        stat.quips.forEach((_, quipIndex) => {
          const out = renderStatWith(stat, { n, x, quipIndex, tool: 'TicketBurrow 2', rng }, content);
          for (const text of [out.lead, out.label, out.short, out.quip]) {
            const where = `${stat.id} quip ${quipIndex}, n=${n}, x=${x}: ${text}`;
            assert.doesNotMatch(text, /\{[^}]*\}/, `leftover placeholder in ${where}`);
            assert.doesNotMatch(text, /\d\.\d{3,}/, `float artefact in ${where}`);
            assert.doesNotMatch(text, PLURAL_AFTER_ONE, `bad plural in ${where}`);
            assert.doesNotMatch(text, /\b0 (hours|days|of them)\b/, `zero quantity in ${where}`);
            assert.doesNotMatch(text, /undefined|NaN|null/, `broken text in ${where}`);
            assert.doesNotMatch(text, /'/, `straight quote in ${where}`);
          }
        });
      }
    }
  }
});

test('the fake citation points at a path that does not exist on the site', () => {
  const fake = content.stats.find((s) => s.citation);
  assert.ok(fake, 'one stat carries the fake citation');
  assert.match(fake.citation.href, /^\/sources\//);
});

test('scroll comparisons stay within a sensible ratio across the whole range', () => {
  const scroll = content.stats.find((s) => s.scroll);
  const step = Math.ceil((scroll.max - scroll.min) / 500);
  for (let pages = scroll.min; pages <= scroll.max; pages += step) {
    const metres = pages * A4_METRES;
    const phrase = compareDistance(metres, content.distances);
    const m = phrase.match(/^([\d.,]+) times /);
    const ratio = m ? Number(m[1].replace(/,/g, '')) : 1;
    assert.ok(ratio <= 5, `${pages} pages → "${phrase}"`);
  }
  assert.equal(compareDistance(42195, content.distances), 'about the length of a marathon');
  assert.equal(compareDistance(17698, content.distances), '1.2 times the width of the Strait of Gibraltar');
  assert.equal(compareDistance(1500, content.distances), '1.8 times the height of the Burj Khalifa');
});

test('selectStats respects the per-topic cap even with a tiny pool', () => {
  const pool = {
    ...content,
    STATS_PER_WRAP: 3,
    MAX_PER_TOPIC: 1,
    stats: content.stats.filter((s) => ['calls', 'email', 'ai', 'slides'].includes(s.topic)),
  };
  for (const seed of SEEDS.slice(0, 200)) {
    const topics = selectStats(seed, pool).map((s) => s.topic);
    assert.equal(new Set(topics).size, topics.length);
  }
});

test('summary-card lines read as plain English at every edge value', () => {
  const rng = stream(2, 'summary-test');
  for (const stat of content.stats) {
    for (const n of stat.format === 'percent' ? [stat.min, stat.max] : [stat.min, stat.max]) {
      const out = renderStatWith(stat, { n, x: 1, quipIndex: 0, tool: 'TicketBurrow 2', rng }, content);
      const line = `${out.display} ${out.short}`;
      assert.doesNotMatch(line, /×/, `${stat.id}: "${line}" uses × as a word`);
      assert.doesNotMatch(line, /(^|[^\d.,])1 (times|posts|emails|requests|managers|tickets)\b/, `${stat.id}: "${line}"`);
    }
  }
});
