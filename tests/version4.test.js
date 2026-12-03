import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as content from '../docs/js/content/index.js';
import { generateWrap } from '../docs/js/wrap.js';
import { decodeProfile, profileRules, JOB_ITEMS } from '../docs/js/profile.js';

const V3_LIVE = JSON.parse(readFileSync(new URL('./fixtures/v3-live-wraps.json', import.meta.url), 'utf8'));
const summary = (w) => ({
  stats: w.stats.map((s) => [s.id, s.value, s.quip, s.lead, s.label, s.short]),
  tool: w.tool,
  persona: w.persona.name,
  phrases: w.topPhrases.map((p) => p.text),
  formats: w.wrappedSlides.map((f) => JSON.stringify(f)),
  summaryStatIds: w.summaryStatIds,
  replaceability: [w.replaceability.cantDo, w.replaceability.quip],
});

test('version-3 links shared so far replay exactly (untailored)', () => {
  for (const [seed, expected] of Object.entries(V3_LIVE.untailored)) {
    assert.deepEqual(summary(generateWrap(Number(seed), content, null, 3)), expected, `seed ${seed}`);
  }
});

test('version-3 links shared so far replay exactly (tailored)', () => {
  for (const [key, expected] of Object.entries(V3_LIVE.tailored)) {
    const [seed, code] = key.split(':');
    assert.deepEqual(summary(generateWrap(Number(seed), content, decodeProfile(code), 3)), expected, `link ${key}`);
  }
});

// From the joke swarm (specs/2026-12-03-joke-swarm-candidates.md): every ★ pick and
// every joke the fact-checkers scored 4 or 5, plus the personas that weren't duplicates.
const SWARM_JOKES = ['dishwasher-closed', 'mug-soaking', 'fridge-clearout-email', 'room-ghost-bookings', 'room-no-signal', 'room-temperature-debate', 'dry-markers', 'room-squatters', 'in-today', 'commute-delay-minutes', 'commute-emails', 'forgot-attachment', 'just-bumping', 'scheduled-early', 'thumbs-up-replies', 'lonely-hi', 'busy-ignored', 'frozen-face', 'side-chat', 'auto-dates', 'slide-nudge-minutes', 'font-shrink', 'skip-this-slide', 'notes-on-big-screen', 'update-snooze', 'vpn-drops', 'off-and-on', 'headset-wrong-device', 'phishing-sim-caught', 'reported-real-emails', 'read-and-understood', 'prove-identity', 'self-review-recycled', 'comfortable-temperature', 'standing-desk-raised', 'silent-headphones', 'chair-levers', 'office-cake-slices', 'stranger-cards', 'fun-fact', 'engagement-surveys', 'one-on-one-moved', 'no-blockers', 'on-track-reports', 'done-by-friday', 'resend-file', 'already-answered', 'conflicting-docs', 'request-access', 'untitled-docs', 'desk-lunches', 'chair-minutes', 'jetlag-capacity', 'badge-glances', 'take-offline', 'circle-back-promised', 'deep-dives', 'ai-workslop-inbox', 'ai-em-dashes', 'ai-fake-credit', 'bed-minutes', 'frame-tidy', 'pens-lent', 'dock-coaxing', 'tabs-peak', 'got-a-minute', 'longest-focus'];
const SWARM_PERSONAS = ['The Kitchen Diplomat', 'The Mug Loyalist', 'The Room Scout', 'The Glass Knocker', 'The Sunday-Night Booker', 'The Car Park Cartographer', 'The In-Transit Executive', 'The Drafts Folder Diplomat', 'The Gentle Nudger', 'The Thread Detective', 'The Channel Collector', 'The Corridor Caller', 'The Hand Talker', 'The Colour-Code Cartographer', 'The Paste-Special Purist', 'The Pixel Nudger', 'The Appendix Curator', 'The Restart Dodger', 'The Reconnect Artist', 'The Phish Reporter', 'The Timesheet Historian', 'The Leave Banker', 'The Layer Strategist', 'The Office Botanist', 'The Cake Radar', 'The Fun-Fact Veteran', 'The Friday Optimist', 'The Watermelon Reporter', 'The Version Historian', 'The Link Librarian', 'The Desk Picnicker', 'The Standing Desk Optimist', 'The Boarding Group Optimist', 'The Lanyard Collector', 'The Circle-Back Champion', 'The Jargon Translator', 'The Em Dash Exile', 'The Agent Wrangler', 'The Kitchen-Table Executive', 'The Signal Chaser', 'The Sticky Note Strategist', 'The Tab Collector', 'The Headphone Diplomat'];

test('version 4 adds the swarm jokes and personas', () => {
  assert.equal(content.CONTENT_VERSION, 4);
  const stats = new Map(content.stats.map((s) => [s.id, s]));
  for (const id of SWARM_JOKES) assert.equal(stats.get(id)?.since, 4, `${id} missing or not since: 4`);
  const personas = new Map(content.personas.map((p) => [p.name, p]));
  for (const name of SWARM_PERSONAS) assert.equal(personas.get(name)?.since, 4, `${name} missing or not since: 4`);
});

// A tag excludes a joke when the answers rule it out, so a joke tagged both
// `office` and `home` would only ever reach hybrid workers.
test('every joke and persona can reach both office and remote workers, or is about one of them', () => {
  // Only the workplace answers differ; everything else is answered as inclusively as possible.
  const everything = { meetings: 'lots', manager: true, ai: 'heavy', job: JOB_ITEMS, inbox: 'pinging', team: 'sun', tenure: null };
  const office = profileRules({ ...everything, workplace: 'office', home: null });
  const remote = profileRules({ ...everything, workplace: 'remote', home: 'cast' });
  const blocked = (rules, tags = []) => tags.some((t) => rules.exclude.has(t));
  for (const item of [...content.stats, ...content.personas]) {
    const label = item.id ?? item.name;
    assert.ok(!(blocked(office, item.tags) && blocked(remote, item.tags)), `${label} reaches neither office nor remote workers`);
  }
});

// Stat selection only caps topics, so jokes sharing a subject must sit in topics
// that together can't fill more than two slots.
test('no subject can fill more than two stat slots', () => {
  const topicsBySubject = new Map();
  for (const stat of content.stats.filter((s) => s.subject)) {
    const topics = topicsBySubject.get(stat.subject) ?? new Map();
    topics.set(stat.topic, (topics.get(stat.topic) ?? 0) + 1);
    topicsBySubject.set(stat.subject, topics);
  }
  for (const [subject, topics] of topicsBySubject) {
    const slots = [...topics.values()].reduce((sum, n) => sum + Math.min(n, content.MAX_PER_TOPIC), 0);
    assert.ok(slots <= 2, `${subject}: up to ${slots} stats across ${[...topics.keys()].join(', ')}`);
  }
});

// Slide-readability rules from the version-4 review. Older jokes are exempt where noted.
const pluralOf = (text) => (Array.isArray(text) ? text[1] : text);
const isBareCount = (stat) => pluralOf(stat.label) === 'times';

test('number-first slides say who did what, since the lead is not shown', () => {
  for (const stat of content.stats.filter((s) => (s.since ?? 1) >= 4 && isBareCount(s))) {
    const short = pluralOf(stat.short);
    assert.ok(short.startsWith('times ') || short.split(/\s+/).length >= 4, `${stat.id}: "${short}" is the whole headline`);
  }
});

test('a joke that can show the number 1 has a singular summary line', () => {
  for (const stat of content.stats.filter((s) => s.min <= 1 && s.format !== 'percent')) {
    assert.ok(Array.isArray(stat.short), `${stat.id}: "1 ${stat.short}"`);
  }
});

test('labels under the big number stay short enough for a phone', () => {
  for (const stat of content.stats.filter((s) => (s.since ?? 1) >= 4)) {
    const label = pluralOf(stat.label);
    assert.ok(label.length <= 55, `${stat.id}: ${label.length} characters`);
  }
});

// Slides never present a survey's figure next to a random number. Newer quips
// keep real statistics in the research notes, not on the slide.
test('quips added in version 4 do not quote survey figures', () => {
  const SURVEY = /\d+ ?%|\bin one (survey|study)\b|\bresearch(ers)?\b|\b(half|a quarter|a third|two thirds) of\b|\b(one|two|three|four|six) in (four|five|six|ten)\b|\bwere rated\b|\bsay they'd\b|\b(nearly everyone|some people) (says?|restart)\b|\bmost hated\b/i;
  const ALLOWED = new Set(['auto-dates']); // the gene renaming is a fact, not a survey result
  for (const stat of content.stats.filter((s) => (s.since ?? 1) >= 4 && !ALLOWED.has(s.id))) {
    for (const quip of stat.quips) {
      const text = typeof quip === 'string' ? quip : quip.text ?? '';
      assert.ok(!SURVEY.test(text), `${stat.id}: ${text}`);
    }
  }
});
