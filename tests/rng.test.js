import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hash, mulberry32, stream, rankPick, toCode, parseCode, newSeed, MAX_SEED } from '../docs/js/rng.js';
import { fill, fmt, fmt1, count } from '../docs/js/format.js';

test('hash and mulberry32 are deterministic', () => {
  assert.equal(hash(42, 'stat:a'), hash(42, 'stat:a'));
  assert.notEqual(hash(42, 'stat:a'), hash(43, 'stat:a'));
  assert.notEqual(hash(42, 'stat:a'), hash(42, 'stat:b'));
  const a = mulberry32(7);
  const b = mulberry32(7);
  for (let i = 0; i < 100; i++) assert.equal(a(), b());
});

test('stream.int stays within bounds, inclusive', () => {
  const rng = stream(1, 'bounds');
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = rng.int(3, 7);
    assert.ok(v >= 3 && v <= 7);
    seen.add(v);
  }
  assert.equal(seen.size, 5);
});

test('rankPick is stable when items are appended', () => {
  const pool = ['a', 'b', 'c', 'd', 'e'];
  for (let seed = 0; seed < 200; seed++) {
    const before = rankPick(seed, 'ns', pool, 2);
    const after = rankPick(seed, 'ns', [...pool, 'f'], 2);
    // Appending only changes the result if the new item outranks one of the picks.
    if (!after.includes('f')) assert.deepEqual(after, before);
  }
});

test('codes round-trip and bad codes are rejected', () => {
  for (const seed of [0, 1, 35, 36, 123456789, MAX_SEED]) {
    assert.equal(parseCode(toCode(seed)), seed);
  }
  for (const bad of ['', 'abc!', 'zzzzzzzz', '1z141z4', null, undefined, ' 12', '-1', '1.5']) {
    assert.equal(parseCode(bad), null, `expected ${JSON.stringify(bad)} to be rejected`);
  }
  assert.equal(parseCode('ZZ'), parseCode('zz'));
});

test('newSeed returns a uint32', () => {
  for (let i = 0; i < 50; i++) {
    const s = newSeed();
    assert.ok(Number.isInteger(s) && s >= 0 && s <= MAX_SEED);
  }
});

test('format is pinned to en-US', () => {
  assert.equal(fmt(48213), '48,213');
  assert.equal(fmt1(97.8), '97.8');
  assert.equal(fmt1(100 - 97.8), '2.2');
  assert.equal(count(1, 'time', 'times'), '1 time');
  assert.equal(count(2, 'time', 'times'), '2 times');
});

test('fill handles values, plurals and unknown names', () => {
  assert.equal(fill('{n} and {x:time|times}', { n: 1200, x: 1 }), '1,200 and 1 time');
  assert.equal(fill('{x:time|times}', { x: 3 }), '3 times');
  assert.equal(fill('{rest}%', { rest: '2.2' }), '2.2%');
  assert.equal(fill('{nope}', {}), '{nope}');
});

test('smartQuotes turns straight quotes into typographic ones', async () => {
  const { smartQuotes } = await import('../docs/js/format.js');
  assert.equal(smartQuotes("'You're absolutely right!' it said"), '‘You’re absolutely right!’ it said');
  assert.equal(smartQuotes("turned 'no' into"), 'turned ‘no’ into');
  assert.equal(smartQuotes("Let's circle back"), 'Let’s circle back');
});
