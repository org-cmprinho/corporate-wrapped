import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as content from '../docs/js/content/index.js';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));

test('stats are well-formed', () => {
  const ids = new Set();
  for (const s of content.stats) {
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    for (const field of ['id', 'topic', 'lead', 'label', 'short']) assert.ok(s[field], `${s.id}: missing ${field}`);
    assert.ok(s.min < s.max, `${s.id}: min must be below max`);
    assert.ok(Array.isArray(s.quips) && s.quips.length > 0, `${s.id}: needs at least one quip`);
    if (s.screen === 'spreadsheet') assert.ok(s.formula, `${s.id}: spreadsheet needs a formula`);
    if (s.format === 'percent') assert.ok(s.max <= 100, `${s.id}: percent above 100`);
    if (s.x?.fractionOf) assert.ok(s.x.fractionOf[0] < s.x.fractionOf[1] && s.x.fractionOf[1] <= 1);
  }
  assert.ok(content.stats.length >= content.STATS_PER_WRAP);
});

test('there are enough topics to fill a wrap under the per-topic cap', () => {
  const topics = new Set(content.stats.map((s) => s.topic));
  assert.ok(topics.size * content.MAX_PER_TOPIC >= content.STATS_PER_WRAP);
});

test('frame copy pools are big enough', () => {
  assert.ok(content.phrases.length >= 5);
  assert.ok(content.participantNames.length >= 2);
  assert.ok(content.participantStatuses.length >= 2);
  assert.ok(content.personas.every((p) => p.name && p.description));
  assert.ok(content.distances.every((d) => d.label && d.metres > 0));
});

test('every photo has full attribution and its file exists', () => {
  for (const p of content.photos) {
    for (const field of ['id', 'file', 'alt', 'photographer', 'photographerUrl', 'photoUrl']) {
      assert.ok(p[field], `photo ${p.id}: missing ${field}`);
    }
    assert.match(p.photographerUrl, /^https:\/\/unsplash\.com\/@/);
    assert.match(p.photoUrl, /^https:\/\/unsplash\.com\/photos\//);
    assert.ok(existsSync(DOCS + p.file), `missing file docs/${p.file}`);
  }
});

test('the fake source path does not exist and 404.html does', () => {
  const fake = content.stats.find((s) => s.citation);
  assert.ok(!existsSync(DOCS + fake.citation.href.slice(1)));
  if (existsSync(DOCS + 'index.html')) assert.ok(existsSync(DOCS + '404.html'), 'docs/404.html is missing');
});

// WCAG relative luminance contrast.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// color-mix(in srgb, a p%, b): a straight mix of the two colours' channels.
const mix = (a, b, share) => '#' + [1, 3, 5]
  .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share)))
  .map((c) => c.toString(16).padStart(2, '0')).join('');

const cssText = () => readFileSync(DOCS + 'styles.css', 'utf8');
const themesIn = (text) => [...text.matchAll(/\.theme-(\w+)\s*\{[^}]*--accent:\s*(#[0-9a-fA-F]{6});[^}]*--on-accent:\s*(#[0-9a-fA-F]{6});/g)];
const rootColour = (text, name) => text.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

test('each slide colour and its note text have at least 4.5:1 contrast', () => {
  const themes = themesIn(cssText());
  assert.ok(themes.length >= 5, 'expected at least 5 themes with --accent and --on-accent');
  for (const [, name, accent, onAccent] of themes) {
    const ratio = contrast(accent, onAccent);
    assert.ok(ratio >= 4.5, `theme ${name}: ${ratio.toFixed(2)}:1`);
  }
});

test('ink on paper and on every highlighter tint has at least 4.5:1 contrast', () => {
  const text = cssText();
  const paper = rootColour(text, 'paper');
  const ink = rootColour(text, 'paper-ink');
  assert.ok(paper && ink, 'styles.css needs --paper and --paper-ink');
  assert.ok(contrast(paper, ink) >= 4.5, `ink on paper: ${contrast(paper, ink).toFixed(2)}:1`);
  const strength = Number(text.match(/--tint:\s*color-mix\(in srgb, var\(--accent\) (\d+)%, var\(--paper\)\)/)?.[1]);
  assert.ok(strength > 0, 'styles.css needs --tint: color-mix(in srgb, var(--accent) N%, var(--paper))');
  for (const [, name, accent] of themesIn(text)) {
    const tint = mix(accent, paper, strength / 100);
    const ratio = contrast(tint, ink);
    assert.ok(ratio >= 4.5, `${name} highlighter: ${ratio.toFixed(2)}:1`);
  }
});

const TAGS = new Set(['meetings', 'video', 'office', 'commute', 'manager', 'ai', 'spreadsheets', 'slides', 'tool', 'travel', 'printing', 'coffee', 'email', 'general', 'chat', 'home', 'pets', 'kids', 'timezones', 'newbie', 'veteran']);

test('every stat, persona and tagged phrase uses known tags', () => {
  for (const s of content.stats) {
    assert.ok(Array.isArray(s.tags) && s.tags.length > 0, `${s.id}: needs tags`);
    for (const t of s.tags) assert.ok(TAGS.has(t), `${s.id}: unknown tag ${t}`);
  }
  for (const p of content.personas) for (const t of p.tags ?? []) assert.ok(TAGS.has(t), `${p.name}: unknown tag ${t}`);
  for (const p of content.phrases) {
    if (typeof p === 'string') continue;
    assert.ok(p.text, 'tagged phrase needs text');
    for (const t of p.tags ?? []) assert.ok(TAGS.has(t), `${p.text}: unknown tag ${t}`);
  }
});
