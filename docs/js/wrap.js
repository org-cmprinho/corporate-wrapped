// generateWrap(seed, content, answers) turns one 32-bit seed into a complete
// wrap as plain data. With survey answers (from /custom/), the same seed is
// tailored: some jokes are excluded, some favoured, and numbers are drawn from
// the band of their range that fits the answers. No DOM here, so the tests can
// run it in Node.

import * as defaultContent from './content/index.js';
import { stream, rankKey, rankPick, toCode } from './rng.js';
import { fmt, fmt1, plural, count, fill, smartQuotes } from './format.js';
import { profileRules, encodeProfile, describeProfile } from './profile.js';

export const A4_METRES = 0.297;
export const THEME_COUNT = 5;
const BANDS = ['low', 'mid', 'high'];

// `version` picks the content pool: a shared link replays the pool it was made with,
// so jokes added later never reshuffle it. Default: the latest version.
export function generateWrap(seed, allContent = defaultContent, answers = null, version = allContent.CONTENT_VERSION ?? 1) {
  const inVersion = (item) => (item.since ?? 1) <= version;
  const content = {
    ...allContent,
    stats: allContent.stats.filter(inVersion),
    personas: allContent.personas.filter(inVersion),
    wrappedFormats: { ...allContent.wrappedFormats, genres: allContent.wrappedFormats.genres.filter(inVersion) },
  };
  const rules = answers ? profileRules(answers) : null;
  // Version-1 links predate quip tags and the subject cap: they replay exactly as first shared.
  const legacy = version < 2;
  const tool = pickTool(seed, content.internalTools, rules);
  const chosen = selectStats(seed, content, rules);
  const stats = chosen.map((stat) => renderStat(seed, stat, tool, content, rules, legacy));
  const people = participants(seed, content);
  // Each subject (adapter, deck, printer…) shows up at most twice per wrap.
  const subjects = legacy ? { add() {}, fits: () => true } : subjectBudget(chosen.map((s) => s.subject));
  const personaPick = persona(seed, content.personas, rules, subjects);
  const phrases = topPhrases(seed, content.phrases, rules, subjects);
  const formats = wrappedSlides(seed, stats, chosen, people, content, rules, subjects);

  return {
    seed,
    code: toCode(seed),
    version,
    profile: answers ? encodeProfile(answers) : null,
    tailoredTo: answers ? describeProfile(answers) : null,
    meetingTitle: rankPick(seed, 'meeting', content.meetingTitles, 1)[0],
    timerStart: stream(seed, 'timer').int(41 * 60 + 7, 2 * 3600 + 59 * 60),
    themeOffset: stream(seed, 'theme').int(0, THEME_COUNT - 1),
    jobTitle: jobTitle(seed, content.titleParts),
    tool,
    stats,
    summaryStatIds: summaryStatIds(stats, chosen),
    wrappedSlides: formats,
    topPhrases: phrases,
    persona: personaPick,
    participants: people,
    lobbyPhoto: rankPick(seed, 'lobby-photo', content.photos, 1)[0] ?? null,
    replaceability: replaceability(seed, content.replaceability, rules, legacy),
  };
}

const isExcluded = (tags = [], rules) => Boolean(rules) && tags.some((t) => rules.exclude.has(t));

// Counts how often each subject has appeared; `fits` says whether one more is allowed.
function subjectBudget(initial) {
  const counts = new Map();
  const add = (subject) => subject && counts.set(subject, (counts.get(subject) ?? 0) + 1);
  initial.forEach(add);
  return { add, fits: (subject) => !subject || (counts.get(subject) ?? 0) < 2 };
}

// Takes `count` items from an already-ranked list, skipping subjects that are used up.
// If that leaves too few, the rest are filled in rank order anyway.
function takeWithinBudget(ranked, count, budget) {
  const out = [];
  for (const item of ranked) {
    if (out.length === count) break;
    if (budget.fits(item.subject)) out.push(item);
  }
  for (const item of ranked) {
    if (out.length === count) break;
    if (!out.includes(item)) out.push(item);
  }
  out.forEach((item) => budget.add(item.subject));
  return out;
}

// The summary card shows the three numbers that sit highest in their own range.
function summaryStatIds(stats, chosen) {
  const position = (s, d) =>
    d.scale === 'log'
      ? (Math.log(s.value) - Math.log(d.min)) / (Math.log(d.max) - Math.log(d.min))
      : (s.value - d.min) / (d.max - d.min);
  return stats
    .map((s, i) => ({ id: s.id, i, score: position(s, chosen[i]) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((s) => s.id);
}

// Quips are strings, functions, or { text | fn, tags }.
const quipTags = (quip) => (quip && typeof quip === 'object' ? quip.tags ?? [] : []);
const quipBody = (quip) => (quip && typeof quip === 'object' ? quip.fn ?? quip.text : quip);

// Internal tools are plain names or { name, tags }. Their rank id is always the name.
const toolName = (tool) => (typeof tool === 'string' ? tool : tool.name);

function pickTool(seed, tools, rules) {
  const fitting = tools.filter((t) => !isExcluded(typeof t === 'string' ? [] : t.tags, rules));
  return toolName(rankPick(seed, 'tool', fitting.length ? fitting : tools, 1, toolName)[0]);
}

function statWeight(stat, rules) {
  const base = stat.weight ?? 1;
  if (!rules) return base;
  return (stat.tags ?? []).reduce((w, tag) => w * (rules.boost.get(tag) ?? 1), base);
}

// Picks the stats for a wrap: ranked by a per-stat key, at most MAX_PER_TOPIC per topic.
// Stats the answers exclude only fill slots that the eligible ones can't.
export function selectStats(seed, content, rules = null) {
  const ranked = content.stats
    .map((stat) => ({
      stat,
      k: rankKey(seed, `stat:${stat.id}`, statWeight(stat, rules)),
      excluded: isExcluded(stat.tags, rules),
    }))
    .sort((a, b) => b.k - a.k);

  const perTopic = new Map();
  const chosen = [];
  const take = (candidates) => {
    for (const { stat } of candidates) {
      if (chosen.length >= content.STATS_PER_WRAP) break;
      const used = perTopic.get(stat.topic) ?? 0;
      if (used >= content.MAX_PER_TOPIC) continue;
      perTopic.set(stat.topic, used + 1);
      chosen.push(stat);
    }
  };
  take(ranked.filter((r) => !r.excluded));
  take(ranked.filter((r) => r.excluded));
  return chosen;
}

// The part of a stat's range to draw from: the whole range, or one third of it.
// For `scale: 'log'` stats the thirds are taken on a log scale.
function valueBounds(stat, rules) {
  const tag = rules && (stat.tags ?? []).find((t) => rules.bands.has(t));
  if (!tag) return [stat.min, stat.max];
  const i = BANDS.indexOf(rules.bands.get(tag));
  if (stat.scale === 'log') {
    const [a, b] = [Math.log(stat.min), Math.log(stat.max)];
    return [Math.exp(a + ((b - a) * i) / 3), Math.exp(a + ((b - a) * (i + 1)) / 3)];
  }
  const span = stat.max - stat.min;
  return [stat.min + (span * i) / 3, stat.min + (span * (i + 1)) / 3];
}

// Log-scale stats (`scale: 'log'`) are drawn evenly in log space, so small values
// are common and big ones rare, like real unread-email counts.
function drawValue(rng, stat, lo, hi) {
  if (stat.format === 'percent') {
    return Math.min(stat.max, Math.max(stat.min, Math.round(rng.float(lo, hi) * 10) / 10));
  }
  const [min, max] = [Math.ceil(lo), Math.max(Math.ceil(lo), Math.floor(hi))];
  if (stat.scale === 'log') {
    return Math.min(max, Math.max(min, Math.round(Math.exp(rng.float(Math.log(lo), Math.log(hi))))));
  }
  return rng.int(min, max);
}

function renderStat(seed, stat, tool, content, rules, legacy = false) {
  const key = `stat:${stat.id}`;
  const [lo, hi] = valueBounds(stat, rules);
  const n = drawValue(stream(seed, `${key}:v`), stat, lo, hi);
  // Quips whose tags the answers exclude are skipped (all quips fit an untailored or version-1 wrap).
  const fitting = stat.quips.map((_, i) => i).filter((i) => legacy || !isExcluded(quipTags(stat.quips[i]), rules));
  const quipPool = fitting.length ? fitting : stat.quips.map((_, i) => i);

  return renderStatWith(stat, {
    n,
    x: stat.x ? secondNumber(stream(seed, `${key}:x`), stat.x, n) : null,
    quipIndex: quipPool[stream(seed, `${key}:q`).int(0, quipPool.length - 1)],
    tool,
    rng: stream(seed, `${key}:ctx`),
    grid: stat.screen === 'spreadsheet' ? spreadsheetGrid(stream(seed, `${key}:grid`)) : null,
  }, content);
}

// Renders one stat from explicit numbers. Exported so the tests can check every
// quip at the edges of its range.
export function renderStatWith(stat, { n, x = null, quipIndex = 0, tool, rng, grid = null }, content = defaultContent) {
  const isPercent = stat.format === 'percent';
  const vars = {
    n: isPercent ? fmt1(n) : n,
    tool,
    hours: Math.round(n / 60),
    days: Math.round(n / 1440),
    rest: fmt1(100 - n),
  };
  if (x !== null) vars.x = x;
  if (stat.scroll) {
    const metres = n * A4_METRES;
    vars.km = fmt1(metres / 1000);
    vars.comparison = compareDistance(metres, content.distances);
  }

  const quip = quipBody(stat.quips[quipIndex]);
  const ctx = { n, x, tool, fmt, fmt1, plural, count, int: rng.int, pick: rng.pick };
  const label = Array.isArray(stat.label) ? plural(n, stat.label[0], stat.label[1]) : stat.label;

  return {
    id: stat.id,
    topic: stat.topic,
    screen: stat.screen ?? 'deck',
    formula: stat.formula ?? null,
    value: n,
    display: isPercent ? `${fmt1(n)}%` : fmt(n),
    lead: smartQuotes(fill(stat.lead, vars)),
    label: smartQuotes(fill(label, vars)),
    short: smartQuotes(fill(Array.isArray(stat.short) ? plural(n, stat.short[0], stat.short[1]) : stat.short, vars)),
    quip: smartQuotes(typeof quip === 'function' ? quip(n, ctx) : fill(quip, vars)),
    citation: stat.citation ?? null,
    badge: stat.badge ? smartQuotes(fill(stat.badge, vars)) : null,
    grid,
  };
}

function secondNumber(rng, spec, n) {
  const raw = 'fractionOf' in spec
    ? Math.round(n * rng.float(spec.fractionOf[0], spec.fractionOf[1]))
    : rng.int(spec.min, spec.max);
  return Math.max(1, Math.min(raw, n));
}

// "about the height of Mount Everest" or "2.4 times the height of Mount Everest".
// Picks the largest landmark the distance still reaches (at least 0.9× of it).
export function compareDistance(metres, distances) {
  const sorted = [...distances].sort((a, b) => a.metres - b.metres);
  const reached = sorted.filter((d) => metres / d.metres >= 0.9);
  const landmark = reached.length ? reached[reached.length - 1] : sorted[0];
  const ratio = metres / landmark.metres;
  if (ratio < 1.1) return `about ${landmark.label}`;
  return `${ratio < 10 ? fmt1(ratio) : fmt(ratio)} times ${landmark.label}`;
}

function jobTitle(seed, parts) {
  const rng = stream(seed, 'job-title');
  return `${rng.pick(parts.seniority)} ${rng.pick(parts.rank)} of ${rng.pick(parts.area)}`;
}

// Phrases are plain strings or { text, tags }. Their rank id is always the text.
const phraseText = (phrase) => (typeof phrase === 'string' ? phrase : phrase.text);

function topPhrases(seed, pool, rules, subjects) {
  const fitting = pool.filter((p) => !isExcluded(typeof p === 'string' ? [] : p.tags, rules));
  const candidates = fitting.length >= 5 ? fitting : pool;
  const ranked = rankPick(seed, 'phrase', candidates, candidates.length, phraseText).map((p) =>
    typeof p === 'string' ? { text: p, subject: null } : p,
  );
  const rng = stream(seed, 'phrase-counts');
  let current = rng.int(400, 1600);
  return takeWithinBudget(ranked, 5, subjects).map((phrase) => {
    const entry = { text: smartQuotes(phrase.text), count: current };
    const next = Math.round(current * rng.float(0.45, 0.85));
    current = Math.max(3, Math.min(next, current - 1));
    return entry;
  });
}

// ── Wrapped-style slides ─────────────────────────────────────────────────────

const FORMAT_KINDS = [
  { id: 'top-percent' },
  { id: 'top-genres' },
  { id: 'top-collaborator' },
  { id: 'work-age' },
  { id: 'meeting-aura' },
  { id: 'on-repeat', tags: ['meetings'] },
];

const favoured = (item, rules) => Boolean(rules) && (item.tags ?? []).some((t) => rules.favour.has(t));

// Items that fit the answers (or all of them, if fewer than `need` fit), favoured ones 3× as likely.
// With a subject budget, used-up subjects are skipped where possible.
function pickFitting(seed, ns, pool, need, rules, idOf, subjects = null) {
  const fitting = pool.filter((item) => !isExcluded(item.tags, rules));
  const candidates = fitting.length >= need ? fitting : pool;
  const weightOf = (item) => (favoured(item, rules) ? 3 : 1);
  if (!subjects) return rankPick(seed, ns, candidates, need, idOf, weightOf);
  return takeWithinBudget(rankPick(seed, ns, candidates, candidates.length, idOf, weightOf), need, subjects);
}

function wrappedSlides(seed, stats, chosen, people, content, rules, subjects) {
  // The top-percent slide repeats one of the wrap's stats, so it needs one whose subject has room.
  const badgeStats = stats.filter((s, i) => s.badge && subjects.fits(chosen[i].subject));
  const kinds = FORMAT_KINDS.filter((k) => k.id !== 'top-percent' || badgeStats.length > 0);
  const picked = pickFitting(seed, 'format', kinds, content.WRAPPED_SLIDES_PER_WRAP, rules, (k) => k.id);
  const f = content.wrappedFormats;
  const builders = {
    'top-percent': () => {
      const stat = rankPick(seed, 'format:top-percent', badgeStats, 1, (s) => s.id)[0];
      subjects.add(chosen[stats.indexOf(stat)].subject);
      const percent = Math.round(stream(seed, 'format:top-percent:v').float(f.topPercent.min, f.topPercent.max) * 10) / 10;
      const display = `${Number.isInteger(percent) ? percent : fmt1(percent)}%`;
      return { kind: 'top-percent', statId: stat.id, percent, display, lead: smartQuotes("You're in the top"), label: stat.badge };
    },
    'top-genres': () => ({
      kind: 'top-genres',
      genres: pickFitting(seed, 'format:genre', f.genres, 3, rules, (g) => g.name, subjects).map((g) => smartQuotes(g.name)),
    }),
    'top-collaborator': () => {
      const template = pickFitting(seed, 'format:collaborator', f.collaborators, 1, rules, (c) => c.text)[0];
      const rng = stream(seed, 'format:collaborator:v');
      const n = template.n ? rng.int(template.n[0], template.n[1]) : 0;
      const vars = {
        coworker: people.find((p) => !p.bot)?.name ?? 'Brenda',
        n,
        x: template.x ? Math.max(1, Math.round(n * rng.float(template.x[0], template.x[1]))) : 0,
      };
      return { kind: 'top-collaborator', name: fill(template.name, vars), text: smartQuotes(fill(template.text, vars)) };
    },
    'work-age': () => ({
      kind: 'work-age',
      age: stream(seed, 'format:work-age').int(f.workAge.min, f.workAge.max),
      quip: smartQuotes(rankPick(seed, 'format:work-age:quip', f.workAge.quips, 1)[0]),
    }),
    'meeting-aura': () => ({
      kind: 'meeting-aura',
      colours: pickFitting(seed, 'format:aura', f.auraColours, 2, rules, (c) => c.name).map((c) => ({
        name: c.name,
        hex: c.hex,
        meaning: smartQuotes(c.meaning),
      })),
    }),
    'on-repeat': () => {
      const rng = stream(seed, 'format:on-repeat');
      const c = rng.int(8, 40);
      const r = c + rng.int(1, 6);
      return {
        kind: 'on-repeat',
        meeting: rankPick(seed, 'format:on-repeat:meeting', f.onRepeat.meetings, 1)[0],
        cancelled: c,
        rescheduled: r,
        quip: smartQuotes(fill(rankPick(seed, 'format:on-repeat:quip', f.onRepeat.quips, 1)[0], { c, r })),
      };
    },
  };
  // Build top-percent first (it spends from the subject budget it was checked against),
  // then the rest; the slides keep their picked order.
  const built = new Map();
  for (const k of [...picked].sort((a, b) => (b.id === 'top-percent') - (a.id === 'top-percent'))) built.set(k.id, builders[k.id]());
  return picked.map((k) => built.get(k.id));
}

// Personas that clash with the answers are dropped; ones that match them are three times as likely.
function persona(seed, personas, rules, subjects) {
  const fitting = personas.filter((p) => !isExcluded(p.tags, rules));
  const candidates = fitting.length ? fitting : personas;
  const weightOf = (p) => (rules && (p.tags ?? []).some((t) => rules.favour.has(t)) ? 3 : 1);
  const ranked = rankPick(seed, 'persona', candidates, candidates.length, (p) => p.name, weightOf);
  const picked = takeWithinBudget(ranked, 1, subjects)[0];
  return { name: picked.name, description: smartQuotes(picked.description) };
}

function participants(seed, content) {
  const names = rankPick(seed, 'participant-name', content.participantNames, 2);
  const statuses = rankPick(seed, 'participant-status', content.participantStatuses, 2);
  const photos = rankPick(seed, 'participant-photo', content.photos, 2);
  const notetaker = {
    name: 'Notetaker (AI)',
    initials: 'AI',
    status: rankPick(seed, 'notetaker-status', content.notetakerStatuses, 1)[0],
    photo: null,
    bot: true,
  };
  const humans = names.map((name, i) => ({
    name,
    initials: name.slice(0, 1).toUpperCase(),
    status: statuses[i],
    photo: photos[i] ?? null,
    bot: false,
  }));
  return [notetaker, ...humans];
}

// `percent` is the share of your job AI could do; the page shows the inverse,
// `cantDo`: "Parts of your job AI can't do". Quips are strings or { text, tags }.
function replaceability(seed, spec, rules, legacy = false) {
  const band = rules ? valueBounds({ ...spec, tags: ['score'] }, { bands: new Map([['score', rules.replaceBand]]) }) : [spec.min, spec.max];
  const percent = stream(seed, 'replaceability').int(Math.ceil(band[0]), Math.floor(band[1]));
  const quipText = (q) => (typeof q === 'string' ? q : q.text);
  const fitting = spec.quips.filter((q) => legacy || !isExcluded(typeof q === 'string' ? [] : q.tags, rules));
  const quip = rankPick(seed, 'replaceability-quip', fitting.length ? fitting : spec.quips, 1, quipText)[0];
  return { percent, cantDo: 100 - percent, quip: smartQuotes(quipText(quip)) };
}

// Filler cells for the spreadsheet screen: mostly numbers, the odd error.
function spreadsheetGrid(rng) {
  const errors = ['#N/A', '#REF!', '#VALUE!', '#DIV/0!'];
  return Array.from({ length: 6 }, () =>
    Array.from({ length: 5 }, () =>
      rng.next() < 0.12 ? rng.pick(errors) : fmt(rng.int(3, 98000)),
    ),
  );
}
