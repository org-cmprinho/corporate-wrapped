import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';
import {
  JOB_ITEMS, INBOX, HOME, TEAM, TENURE,
  encodeProfile, decodeProfile, profileRules, describeProfile,
} from '../docs/js/profile.js';

const v1 = { workplace: 'hybrid', meetings: 'lots', manager: false, ai: 'some', job: [...JOB_ITEMS] };
const v2 = { ...v1, inbox: 'pinging', home: 'pets', team: 'zones', tenure: 'settled' };
const SEEDS = Array.from({ length: 1500 }, (_, i) => (i * 2246822519 + 3) >>> 0);
const statById = new Map(content.stats.map((s) => [s.id, s]));
const shownTags = (wrap) => wrap.stats.flatMap((s) => statById.get(s.id).tags);

test('v2 codes round-trip every combination of the new answers', () => {
  for (const workplace of ['office', 'hybrid', 'remote']) {
    for (const inbox of INBOX) for (const home of [...HOME, null]) for (const team of TEAM) for (const tenure of TENURE) {
      const answers = { ...v1, workplace, inbox, home, team, tenure };
      const code = encodeProfile(answers);
      assert.match(code, /^2[0-9a-z]{10}$/);
      assert.deepEqual(decodeProfile(code), answers);
    }
  }
});

test('answers without the new questions still encode as v1, so old links keep their code', () => {
  assert.match(encodeProfile(v1), /^1[0-9a-z]{6}$/);
  assert.equal(encodeProfile(decodeProfile('1121203')), '1121203');
});

test('bad v2 codes are rejected', () => {
  for (const bad of ['2000000', '200000000000', '2000000300', '20000003000', '20000000500', '20000000030', '20000000003', '3000000000a']) {
    assert.equal(decodeProfile(bad), null, bad);
  }
});

test('inbox loudness bands email and chat jokes; slot machine boosts them', () => {
  assert.equal(profileRules({ ...v2, inbox: 'hum' }).bands.get('chat'), 'low');
  assert.equal(profileRules({ ...v2, inbox: 'pinging' }).bands.get('email'), 'mid');
  const slot = profileRules({ ...v2, inbox: 'slot' });
  assert.equal(slot.bands.get('chat'), 'high');
  assert.equal(slot.boost.get('chat'), 2);
});

test('call co-stars include or exclude home, pet and kid jokes', () => {
  assert.ok(profileRules({ ...v2, home: 'nobody' }).exclude.has('home'));
  const pets = profileRules({ ...v2, home: 'pets' });
  assert.ok(pets.favour.has('pets') && pets.exclude.has('kids'));
  const cast = profileRules({ ...v2, home: 'cast' });
  assert.ok(cast.favour.has('pets') && cast.favour.has('kids') && !cast.exclude.has('home'));
  assert.ok(profileRules({ ...v2, workplace: 'office', home: null }).exclude.has('home'));
});

test('team spread and tenure exclude the opposite jokes', () => {
  assert.ok(profileRules({ ...v2, team: 'hall' }).exclude.has('timezones'));
  assert.equal(profileRules({ ...v2, team: 'sun' }).bands.get('timezones'), 'high');
  assert.ok(profileRules({ ...v2, tenure: 'new' }).exclude.has('veteran'));
  assert.ok(profileRules({ ...v2, tenure: 'documentation' }).exclude.has('newbie'));
  const settled = profileRules({ ...v2, tenure: 'settled' });
  assert.ok(settled.exclude.has('newbie') && settled.exclude.has('veteran'));
});

test('describeProfile mentions the notable new answers', () => {
  assert.equal(
    describeProfile({ ...v2, inbox: 'slot', home: 'cast', team: 'sun', tenure: 'documentation' }),
    'hybrid work, a lot of meetings, some AI, a slot-machine inbox, the full cast on calls, a team the sun never sets on, the company documentation',
  );
  assert.equal(describeProfile(v1), 'hybrid work, a lot of meetings, some AI');
});

test('generated wraps honour the new answers', () => {
  const office = { ...v2, workplace: 'office', home: null, team: 'hall', tenure: 'settled' };
  for (const seed of SEEDS) {
    const tags = shownTags(generateWrap(seed, content, office));
    for (const banned of ['home', 'timezones', 'newbie', 'veteran']) assert.ok(!tags.includes(banned), `${banned} for seed ${seed}`);
  }
  let petSeen = 0;
  for (const seed of SEEDS) if (generateWrap(seed, content, { ...v2, workplace: 'remote', home: 'pets' }).stats.some((s) => s.id === 'pet-cameo')) petSeen++;
  assert.ok(petSeen > 100, `pet joke only in ${petSeen} wraps`);
});
