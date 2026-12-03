import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';
import { decodeProfile } from '../docs/js/profile.js';

const V2_LIVE = JSON.parse(readFileSync(new URL('./fixtures/v2-live-wraps.json', import.meta.url), 'utf8'));
const summary = (w) => ({
  stats: w.stats.map((s) => [s.id, s.value, s.quip, s.lead, s.label, s.short]),
  tool: w.tool,
  persona: w.persona.name,
  phrases: w.topPhrases.map((p) => p.text),
  formats: w.wrappedSlides.map((f) => JSON.stringify(f)),
  summaryStatIds: w.summaryStatIds,
  replaceability: [w.replaceability.cantDo, w.replaceability.quip],
});

test('version-2 links shared so far replay exactly (untailored)', () => {
  for (const [seed, expected] of Object.entries(V2_LIVE.untailored)) {
    assert.deepEqual(summary(generateWrap(Number(seed), content, null, 2)), expected, `seed ${seed}`);
  }
});

test('version-2 links shared so far replay exactly (tailored)', () => {
  for (const [key, expected] of Object.entries(V2_LIVE.tailored)) {
    const [seed, code] = key.split(':');
    assert.deepEqual(summary(generateWrap(Number(seed), content, decodeProfile(code), 2)), expected, `link ${key}`);
  }
});

const STARRED = ['hotel-nights', 'printer-walks', 'cold-cups', 'unmute-bark', 'mute-mediation', 'acronym-lookups', 'old-names', 'lunch-left', 'file-locked', 'stale-slide', 'whose-eod', 'laundry-loads'];
const PERSONAS = ['The Gate-Change Sprinter', 'The Tray 2 Specialist', 'The Snack Negotiator', 'The 7:42 Regular', 'The Waist-Up Professional', 'The Early Joiner', 'The Emoji Responder'];

test('version 3 adds the 12 starred jokes and 7 personas', () => {
  assert.equal(content.CONTENT_VERSION, 3);
  const stats = new Map(content.stats.map((s) => [s.id, s]));
  for (const id of STARRED) assert.equal(stats.get(id)?.since, 3, `${id} missing or not since: 3`);
  const personas = new Map(content.personas.map((p) => [p.name, p]));
  for (const name of PERSONAS) assert.equal(personas.get(name)?.since, 3, `${name} missing or not since: 3`);
});

test('every survey answer now has at least 2 jokes behind it', () => {
  for (const tag of ['travel', 'printing', 'coffee', 'pets', 'kids', 'newbie', 'veteran', 'commute', 'spreadsheets', 'slides', 'timezones', 'home']) {
    const n = content.stats.filter((s) => s.tags.includes(tag)).length;
    assert.ok(n >= 2, `${tag}: only ${n} jokes`);
  }
});
