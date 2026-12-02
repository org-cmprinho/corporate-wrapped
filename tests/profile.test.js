import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WORKPLACES,
  MEETINGS,
  AI_USE,
  JOB_ITEMS,
  encodeProfile,
  decodeProfile,
  profileRules,
  describeProfile,
} from '../docs/js/profile.js';

function* allAnswers() {
  for (const workplace of WORKPLACES)
    for (const meetings of MEETINGS)
      for (const manager of [false, true])
        for (const ai of AI_USE)
          for (let mask = 0; mask < 64; mask++)
            yield { workplace, meetings, manager, ai, job: JOB_ITEMS.filter((_, i) => mask & (1 << i)) };
}

const base = { workplace: 'hybrid', meetings: 'lots', manager: false, ai: 'some', job: [...JOB_ITEMS] };

// ── Codec ────────────────────────────────────────────────────────────────────

test('encodeProfile and decodeProfile round-trip every combination', () => {
  let count = 0;
  for (const answers of allAnswers()) {
    const code = encodeProfile(answers);
    assert.match(code, /^1[0-9a-z]{6}$/);
    // v1 answers predate the four round-3 questions: those come back as null (no effect).
    assert.deepEqual(decodeProfile(code), { ...answers, inbox: null, home: null, team: null, tenure: null });
    count++;
  }
  assert.equal(count, 3 * 3 * 2 * 3 * 64);
});

test('decodeProfile rejects malformed and unknown codes', () => {
  for (const bad of ['', 'zzz', '2000000', '1300000', '1030000', '1002000', '1000300', '10000zz', '100000', '10000000', null, undefined, 42]) {
    assert.equal(decodeProfile(bad), null, `expected ${JSON.stringify(bad)} to be rejected`);
  }
});

// ── Rules ────────────────────────────────────────────────────────────────────

test('remote work excludes office and commute jokes and favours video calls', () => {
  const rules = profileRules({ ...base, workplace: 'remote' });
  assert.ok(rules.exclude.has('office'));
  assert.ok(rules.exclude.has('commute'));
  assert.equal(rules.boost.get('video'), 2);
  assert.ok(!profileRules({ ...base, workplace: 'office' }).exclude.has('office'));
});

test('no AI use excludes AI jokes; unticked job items are excluded', () => {
  const rules = profileRules({ ...base, ai: 'never', job: ['slides'] });
  assert.ok(rules.exclude.has('ai'));
  for (const item of JOB_ITEMS.filter((i) => i !== 'slides')) assert.ok(rules.exclude.has(item), item);
  assert.ok(!rules.exclude.has('slides'));
});

test('meeting load picks the meetings band; managing people raises it one step', () => {
  assert.equal(profileRules({ ...base, meetings: 'few' }).bands.get('meetings'), 'low');
  assert.equal(profileRules({ ...base, meetings: 'lots' }).bands.get('meetings'), 'mid');
  assert.equal(profileRules({ ...base, meetings: 'wall' }).bands.get('meetings'), 'high');
  assert.equal(profileRules({ ...base, meetings: 'few', manager: true }).bands.get('meetings'), 'mid');
  assert.equal(profileRules({ ...base, meetings: 'wall', manager: true }).bands.get('meetings'), 'high');
  assert.equal(profileRules({ ...base, manager: true }).boost.get('manager'), 2);
  assert.equal(profileRules({ ...base, manager: false }).boost.get('manager'), undefined);
});

test('AI use sets the AI band and the replaceability band', () => {
  assert.equal(profileRules({ ...base, ai: 'never' }).replaceBand, 'low');
  assert.equal(profileRules({ ...base, ai: 'some' }).replaceBand, 'mid');
  assert.equal(profileRules({ ...base, ai: 'heavy' }).replaceBand, 'high');
  assert.equal(profileRules({ ...base, ai: 'some' }).bands.get('ai'), 'low');
  assert.equal(profileRules({ ...base, ai: 'heavy' }).bands.get('ai'), 'high');
  assert.equal(profileRules({ ...base, ai: 'heavy' }).boost.get('ai'), 2);
});

test('describeProfile reads as a short list', () => {
  assert.equal(
    describeProfile({ ...base, meetings: 'wall', manager: true, ai: 'heavy' }),
    'hybrid work, wall-to-wall meetings, managing people, AI all day',
  );
  assert.equal(
    describeProfile({ ...base, workplace: 'remote', meetings: 'few', ai: 'never' }),
    'remote work, a few meetings, no AI',
  );
});

test('favour lists boosted tags and ticked job items', () => {
  const rules = profileRules({ ...base, workplace: 'office', manager: true, job: ['spreadsheets'] });
  assert.ok(rules.favour.has('office'));
  assert.ok(rules.favour.has('manager'));
  assert.ok(rules.favour.has('spreadsheets'));
  assert.ok(!rules.favour.has('slides'));
});

// ── Generation with a profile ────────────────────────────────────────────────

import { readFileSync } from 'node:fs';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';

const GOLDEN = JSON.parse(readFileSync(new URL('./fixtures/golden-wraps.json', import.meta.url), 'utf8'));
const SEEDS = Array.from({ length: 2000 }, (_, i) => (i * 2246822519 + 7) >>> 0);
const statById = new Map(content.stats.map((s) => [s.id, s]));
const phraseTags = new Map(content.phrases.map((p) => (typeof p === 'string' ? [p, []] : [p.text, p.tags ?? []])));
const plain = (text) => text.replace(/[‘’]/g, "'");

test('wraps without a profile are exactly what they were before profiles existed', () => {
  for (const [seed, expected] of Object.entries(GOLDEN)) {
    const { profile, tailoredTo, ...wrap } = generateWrap(Number(seed));
    assert.equal(profile, null);
    assert.equal(tailoredTo, null);
    assert.deepEqual(wrap, expected, `seed ${seed} changed`);
  }
});

test('remote workers never get office or commute jokes', () => {
  const answers = { ...base, workplace: 'remote' };
  for (const seed of SEEDS) {
    for (const s of generateWrap(seed, content, answers).stats) {
      const tags = statById.get(s.id).tags;
      assert.ok(!tags.includes('office') && !tags.includes('commute'), `${s.id} shown to a remote worker`);
    }
  }
});

test('people who never use AI get no AI jokes, no AI phrases and a low replaceability score', () => {
  const answers = { ...base, ai: 'never' };
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed, content, answers);
    for (const s of wrap.stats) assert.ok(!statById.get(s.id).tags.includes('ai'), s.id);
    for (const p of wrap.topPhrases) assert.ok(!phraseTags.get(plain(p.text))?.includes('ai'), p.text);
    assert.ok(wrap.replaceability.percent <= 31, `replaceability ${wrap.replaceability.percent}`);
  }
});

test('wall-to-wall meetings put meeting numbers in the top third of their range', () => {
  const answers = { ...base, meetings: 'wall' };
  const rules = profileRules(answers);
  let checked = 0;
  for (const seed of SEEDS) {
    for (const s of generateWrap(seed, content, answers).stats) {
      const def = statById.get(s.id);
      const bandTag = def.tags.find((t) => rules.bands.has(t));
      if (bandTag !== 'meetings') continue;
      // Log-scale stats split their range into thirds on a log scale.
      const topThird = def.scale === 'log'
        ? Math.exp(Math.log(def.min) + ((Math.log(def.max) - Math.log(def.min)) * 2) / 3)
        : def.min + ((def.max - def.min) * 2) / 3;
      assert.ok(s.value >= topThird - 0.5, `${s.id}=${s.value}`);
      checked++;
    }
  }
  assert.ok(checked > 500, `only ${checked} meeting stats checked`);
});

test('the same seed and answers always give the same wrap, and the wrap records them', () => {
  const answers = { ...base, meetings: 'wall', manager: true, ai: 'heavy' };
  const a = generateWrap(99, content, answers);
  assert.deepEqual(a, generateWrap(99, content, answers));
  assert.equal(a.tailoredTo, 'hybrid work, wall-to-wall meetings, managing people, AI all day');
  assert.equal(a.profile, encodeProfile(answers));
});

test('the most restrictive answers still fill a whole wrap', () => {
  const answers = { workplace: 'remote', meetings: 'few', manager: false, ai: 'never', job: [] };
  for (const seed of SEEDS.slice(0, 500)) {
    const wrap = generateWrap(seed, content, answers);
    assert.equal(wrap.stats.length, content.STATS_PER_WRAP);
    assert.equal(wrap.topPhrases.length, 5);
    const perTopic = {};
    for (const s of wrap.stats) perTopic[s.topic] = (perTopic[s.topic] ?? 0) + 1;
    assert.ok(Object.values(perTopic).every((n) => n <= content.MAX_PER_TOPIC));
  }
});

test('when too few jokes fit the answers, the rest of the wrap is filled from the others', () => {
  const tiny = {
    ...content,
    stats: content.stats.filter((s) => s.tags.includes('ai') || s.tags.includes('office') || ['on-time', 'quick-question', 'training-slides'].includes(s.id)),
  };
  const wrap = generateWrap(5, tiny, { ...base, workplace: 'remote', ai: 'never' });
  assert.equal(wrap.stats.length, content.STATS_PER_WRAP);
  const ids = wrap.stats.map((s) => s.id);
  for (const id of ['on-time', 'quick-question', 'training-slides']) assert.ok(ids.includes(id), `${id} missing`);
});

// ── Fixes from the final review ──────────────────────────────────────────────

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';

test('people who never use AI see no AI in any joke or phrase text', () => {
  const answers = { workplace: 'remote', meetings: 'wall', manager: false, ai: 'never', job: [...JOB_ITEMS] };
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed, content, answers);
    const texts = [...wrap.stats.flatMap((s) => [s.lead, s.label, s.quip]), ...wrap.topPhrases.map((p) => p.text)];
    for (const text of texts) assert.doesNotMatch(text, /\bAI\b|chatbot/, `seed ${seed}: ${text}`);
  }
});

test('managing people makes the reorg joke more likely', () => {
  const count = (manager) =>
    SEEDS.filter((seed) => generateWrap(seed, content, { ...base, manager }).stats.some((s) => s.id === 'new-managers')).length;
  const managers = count(true);
  const others = count(false);
  assert.ok(managers > others * 1.4, `managers ${managers} vs others ${others}`);
});

const HASHES_FILE = new URL('./fixtures/golden-hashes.json', import.meta.url);
const GOLDEN_HASHES = existsSync(HASHES_FILE) ? JSON.parse(readFileSync(HASHES_FILE, 'utf8')) : {};
const wrapHash = (wrap) => createHash('sha256').update(JSON.stringify(wrap)).digest('hex').slice(0, 16);

test('the pinned untailored wraps cover every stat, persona and phrase', () => {
  const seen = { stats: new Set(), personas: new Set(), phrases: new Set() };
  for (const seed of Object.keys(GOLDEN_HASHES)) {
    const wrap = generateWrap(Number(seed));
    wrap.stats.forEach((s) => seen.stats.add(s.id));
    seen.personas.add(wrap.persona.name);
    wrap.topPhrases.forEach((p) => seen.phrases.add(plain(p.text)));
  }
  assert.equal(seen.stats.size, content.stats.length, 'stats not covered');
  assert.equal(seen.personas.size, content.personas.length, 'personas not covered');
  assert.equal(seen.phrases.size, content.phrases.length, 'phrases not covered');
});

test('untailored wraps match their pinned hashes', () => {
  for (const [seed, hash] of Object.entries(GOLDEN_HASHES)) {
    assert.equal(wrapHash(generateWrap(Number(seed))), hash, `seed ${seed} changed`);
  }
});
