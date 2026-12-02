import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';
import { JOB_ITEMS } from '../docs/js/profile.js';
import { formatTexts } from './helpers.js';

const SEEDS = Array.from({ length: 3000 }, (_, i) => (i * 2654435761 + 17) >>> 0);
const statById = new Map(content.stats.map((s) => [s.id, s]));
const subjectOf = (item) => item?.subject ?? null;
const personaByName = new Map(content.personas.map((p) => [p.name, p]));
const phraseByText = new Map(content.phrases.filter((p) => typeof p !== 'string').map((p) => [p.text, p]));
const genreByName = new Map(content.wrappedFormats.genres.map((g) => [g.name, g]));
const plain = (t) => t.replace(/[‘’]/g, "'");

test('the 10 round-3 jokes exist and chat jokes are tagged chat', () => {
  for (const id of ['pinged', 'window-switches', 'just-seeing-this', 'pet-cameo', 'doorbell', 'small-colleague', 'timezone-maths', 'odd-hours-calls', 'where-do-i-find', 'we-tried-that']) {
    assert.ok(statById.has(id), `${id} missing`);
  }
  for (const id of ['status-green', 'quick-question', 'typing-vanished']) assert.ok(statById.get(id).tags.includes('chat'), id);
});

test('quips respect the answers: no printer quips for people who unticked the printer', () => {
  const answers = { workplace: 'remote', meetings: 'few', manager: false, ai: 'heavy', job: ['slides', 'tool'] };
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed, content, answers);
    for (const s of wrap.stats) assert.doesNotMatch(s.quip, /printer/i, `${s.id}: ${s.quip}`);
    assert.doesNotMatch(wrap.replaceability.quip, /printer/i);
  }
});

test('no subject appears more than twice in a wrap', () => {
  for (const seed of SEEDS) {
    const wrap = generateWrap(seed);
    const counts = new Map();
    const add = (subject) => subject && counts.set(subject, (counts.get(subject) ?? 0) + 1);
    wrap.stats.forEach((s) => add(subjectOf(statById.get(s.id))));
    add(subjectOf(personaByName.get(wrap.persona.name)));
    wrap.topPhrases.forEach((p) => add(subjectOf(phraseByText.get(plain(p.text)))));
    for (const f of wrap.wrappedSlides) {
      if (f.kind === 'top-percent') add(subjectOf(statById.get(f.statId)));
      if (f.kind === 'top-genres') f.genres.forEach((g) => add(subjectOf(genreByName.get(plain(g)))));
    }
    for (const [subject, n] of counts) assert.ok(n <= 2, `seed ${seed}: "${subject}" appears ${n} times`);
  }
});

test('the AI score is shown inverted: parts of your job AI cannot do, 25–90%', () => {
  for (const seed of SEEDS.slice(0, 500)) {
    const r = generateWrap(seed).replaceability;
    assert.equal(r.cantDo, 100 - r.percent);
    assert.ok(r.cantDo >= 25 && r.cantDo <= 90);
  }
  const never = { workplace: 'office', meetings: 'few', manager: false, ai: 'never', job: [...JOB_ITEMS] };
  for (const seed of SEEDS.slice(0, 300)) assert.ok(generateWrap(seed, content, never).replaceability.cantDo >= 68);
});

test('the summary shows the three most telling numbers, in slide order', () => {
  const position = (s) => {
    const d = statById.get(s.id);
    if (d.scale === 'log') return (Math.log(s.value) - Math.log(d.min)) / (Math.log(d.max) - Math.log(d.min));
    return (s.value - d.min) / (d.max - d.min);
  };
  for (const seed of SEEDS.slice(0, 1000)) {
    const wrap = generateWrap(seed);
    const ids = wrap.summaryStatIds;
    assert.equal(ids.length, 3);
    const order = wrap.stats.map((s) => s.id);
    assert.deepEqual([...ids].sort((a, b) => order.indexOf(a) - order.indexOf(b)), ids, 'slide order');
    const chosen = wrap.stats.filter((s) => ids.includes(s.id)).map(position);
    const rest = wrap.stats.filter((s) => !ids.includes(s.id)).map(position);
    assert.ok(Math.min(...chosen) >= Math.max(...rest) - 1e-9, `seed ${seed}: summary missed a more telling number`);
  }
});

test('new Wrapped-pool items and personas exist', () => {
  for (const name of ['The Time-Zone Juggler', 'The Pet Co-Host', 'The Institutional Memory', 'The Eager Newcomer']) assert.ok(personaByName.has(name), name);
  for (const name of ['Notification jazz', 'Timezone trance', 'Doorbell disco']) assert.ok(genreByName.has(name), name);
});

test('new jokes still render cleanly inside Wrapped-style slides', () => {
  for (const seed of SEEDS.slice(0, 300)) for (const f of generateWrap(seed).wrappedSlides) for (const t of formatTexts(f)) assert.doesNotMatch(t, /\{|undefined|NaN/);
});

import { readFileSync } from 'node:fs';
const V1_LIVE = JSON.parse(readFileSync(new URL('./fixtures/v1-live-stats.json', import.meta.url), 'utf8'));

test('links without a version replay the jokes, numbers and quips they showed when shared', () => {
  for (const [seed, expected] of Object.entries(V1_LIVE)) {
    const stats = generateWrap(Number(seed), content, null, 1).stats.map((s) => [s.id, s.value, s.quip]);
    assert.deepEqual(stats, expected, `live link for seed ${seed} changed`);
  }
});

test('version 1 wraps never contain jokes, personas or genres added later', () => {
  const later = new Set([...content.stats, ...content.personas, ...content.wrappedFormats.genres].filter((x) => (x.since ?? 1) > 1).map((x) => x.id ?? x.name));
  assert.ok(later.size >= 17, 'round-3 items carry since: 2');
  for (const seed of SEEDS.slice(0, 1000)) {
    const w = generateWrap(seed, content, null, 1);
    for (const s of w.stats) assert.ok(!later.has(s.id), s.id);
    assert.ok(!later.has(w.persona.name), w.persona.name);
    assert.equal(w.version, 1);
  }
  assert.equal(generateWrap(1).version, content.CONTENT_VERSION);
});

import { decodeProfile } from '../docs/js/profile.js';
const V1_FULL = JSON.parse(readFileSync(new URL('./fixtures/v1-live-wraps.json', import.meta.url), 'utf8'));
const v1Summary = (w) => ({
  stats: w.stats.map((s) => [s.id, s.value, s.quip, s.lead, s.label]),
  tool: w.tool,
  persona: w.persona.name,
  phrases: w.topPhrases.map((p) => p.text),
  formats: w.wrappedSlides.map((f) => {
    switch (f.kind) {
      case 'top-percent': return [f.kind, f.statId, f.percent, f.label];
      case 'top-genres': return [f.kind, ...f.genres];
      case 'top-collaborator': return [f.kind, f.name, f.text];
      case 'work-age': return [f.kind, f.age, f.quip];
      case 'meeting-aura': return [f.kind, ...f.colours.map((c) => c.name)];
      case 'on-repeat': return [f.kind, f.meeting, f.cancelled, f.rescheduled, f.quip];
    }
  }),
  replaceQuip: w.replaceability.quip,
  replacePercent: w.replaceability.percent,
});

test('old untailored links replay everything they showed: jokes, tool, persona, phrases, Wrapped slides', () => {
  for (const [seed, expected] of Object.entries(V1_FULL.untailored)) {
    assert.deepEqual(v1Summary(generateWrap(Number(seed), content, null, 1)), expected, `seed ${seed}`);
  }
});

test('old tailored links (v1 survey codes) replay everything they showed', () => {
  for (const [key, expected] of Object.entries(V1_FULL.tailored)) {
    const [seed, code] = key.split(':');
    assert.deepEqual(v1Summary(generateWrap(Number(seed), content, decodeProfile(code), 1)), expected, `link ${key}`);
  }
});
