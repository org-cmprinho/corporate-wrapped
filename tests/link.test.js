import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readLink, linkHash } from '../docs/js/link.js';

test('readLink reads the wrap code and answers from the hash', () => {
  assert.deepEqual(readLink('#w=abc123&p=1120139', ''), { code: 'abc123', profile: '1120139', version: null, colour: null });
  assert.deepEqual(readLink('#w=abc123', ''), { code: 'abc123', profile: null, version: null, colour: null });
});

test('readLink falls back to the query string, and the hash wins', () => {
  assert.deepEqual(readLink('', '?w=q1&p=1000000'), { code: 'q1', profile: '1000000', version: null, colour: null });
  assert.deepEqual(readLink('#w=h1', '?w=q1&p=1000000'), { code: 'h1', profile: '1000000', version: null, colour: null });
});

test('readLink returns nulls when nothing is there', () => {
  assert.deepEqual(readLink('', ''), { code: null, profile: null, version: null, colour: null });
  assert.deepEqual(readLink('#', '?'), { code: null, profile: null, version: null, colour: null });
});

test('linkHash writes the answers only when there are some', () => {
  assert.equal(linkHash('abc', null), '#w=abc');
  assert.equal(linkHash('abc', '1120139'), '#w=abc&p=1120139');
});

test('readLink also reads the content version and the summary colour', () => {
  assert.deepEqual(readLink('#w=abc&p=1120139&v=2&c=red', ''), { code: 'abc', profile: '1120139', version: 2, colour: 'red' });
  assert.deepEqual(readLink('#w=abc', ''), { code: 'abc', profile: null, version: null, colour: null });
  assert.equal(readLink('#w=abc&v=zz', '').version, null);
  assert.equal(readLink('#w=abc&c=plaid', '').colour, null);
});

test('linkHash writes version and colour when given', () => {
  assert.equal(linkHash('abc', null, { version: 2 }), '#w=abc&v=2');
  assert.equal(linkHash('abc', '1120139', { version: 2, colour: 'pink' }), '#w=abc&p=1120139&v=2&c=pink');
});
