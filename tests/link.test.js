import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readLink, linkHash } from '../docs/js/link.js';

test('readLink reads the wrap code and answers from the hash', () => {
  assert.deepEqual(readLink('#w=abc123&p=1120139', ''), { code: 'abc123', profile: '1120139' });
  assert.deepEqual(readLink('#w=abc123', ''), { code: 'abc123', profile: null });
});

test('readLink falls back to the query string, and the hash wins', () => {
  assert.deepEqual(readLink('', '?w=q1&p=1000000'), { code: 'q1', profile: '1000000' });
  assert.deepEqual(readLink('#w=h1', '?w=q1&p=1000000'), { code: 'h1', profile: '1000000' });
});

test('readLink returns nulls when nothing is there', () => {
  assert.deepEqual(readLink('', ''), { code: null, profile: null });
  assert.deepEqual(readLink('#', '?'), { code: null, profile: null });
});

test('linkHash writes the answers only when there are some', () => {
  assert.equal(linkHash('abc', null), '#w=abc');
  assert.equal(linkHash('abc', '1120139'), '#w=abc&p=1120139');
});
