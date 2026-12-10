import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as content from '../docs/js/content/index.js';
import { figureFor, rangeCaption, oneIn, BLOCKS_MAX } from '../docs/js/figure.js';

test('percentages become a 10 by 10 grid with that many squares filled', () => {
  assert.deepEqual(figureFor({ format: 'percent', min: 5, max: 70 }, 41.6), { kind: 'waffle', filled: 42 });
  assert.deepEqual(figureFor({ format: 'percent', min: 85, max: 98 }, 97.5), { kind: 'waffle', filled: 98 });
});

test('small ranges become one square per unit', () => {
  assert.deepEqual(figureFor({ min: 3, max: 25 }, 17), { kind: 'blocks', count: 17 });
  assert.deepEqual(figureFor({ min: 1, max: BLOCKS_MAX }, BLOCKS_MAX), { kind: 'blocks', count: BLOCKS_MAX });
});

test('larger ranges become a line from the lowest to the highest value', () => {
  const figure = figureFor({ min: 8000, max: 61000 }, 48213);
  assert.equal(figure.kind, 'range');
  assert.equal(figure.min, 8000);
  assert.equal(figure.max, 61000);
  assert.ok(Math.abs(figure.position - 0.7587) < 0.001);
  assert.equal(figure.caption, 'Top 24% of the office');
});

test('log-scale jokes are placed on a log scale', () => {
  const figure = figureFor({ min: 10, max: 1000, scale: 'log' }, 100);
  assert.ok(Math.abs(figure.position - 0.5) < 1e-9);
});

test('the caption says top or bottom, never 0% or 100%', () => {
  assert.equal(rangeCaption(1), 'Top 1% of the office');
  assert.equal(rangeCaption(0.88), 'Top 12% of the office');
  assert.equal(rangeCaption(0.5), 'Top 50% of the office');
  assert.equal(rangeCaption(0.3), 'Bottom 30% of the office');
  assert.equal(rangeCaption(0), 'Bottom 1% of the office');
});

test('every joke gets a sound picture at both ends of its range', () => {
  for (const stat of content.stats) {
    for (const value of [stat.min, stat.max]) {
      const figure = figureFor(stat, value);
      if (figure.kind === 'waffle') assert.ok(figure.filled >= 0 && figure.filled <= 100, stat.id);
      if (figure.kind === 'blocks') assert.ok(figure.count >= 1 && figure.count <= BLOCKS_MAX, stat.id);
      if (figure.kind === 'range') {
        assert.ok(figure.position >= 0 && figure.position <= 1, `${stat.id}: ${figure.position}`);
        assert.match(figure.caption, /^(Top|Bottom) \d{1,2}% of the office$/);
      }
    }
  }
});

test('a top percentage reads as one in so many people', () => {
  assert.equal(oneIn(0.9), 111);
  assert.equal(oneIn(4.9), 20);
  assert.equal(oneIn(0.1), 1000);
});
