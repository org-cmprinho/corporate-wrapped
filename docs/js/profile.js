// Survey answers for customised wraps (/custom/).
//
// Answers travel in the share link as a 7-character code (`p`), so a tailored
// wrap replays identically for whoever opens the link. profileRules() turns the
// answers into what the generator understands: tags to exclude, tags to favour,
// and which third of a range ("band") to draw numbers from.

export const WORKPLACES = ['office', 'hybrid', 'remote'];
export const MEETINGS = ['few', 'lots', 'wall'];
export const AI_USE = ['never', 'some', 'heavy'];
export const JOB_ITEMS = ['spreadsheets', 'slides', 'tool', 'travel', 'printing', 'coffee'];

const VERSION = '1';
const BANDS = ['low', 'mid', 'high'];

// Code layout: version, workplace, meetings, manager (0/1), AI use, job bitmask (2 base36 chars).
export function encodeProfile({ workplace, meetings, manager, ai, job }) {
  const indexes = [WORKPLACES.indexOf(workplace), MEETINGS.indexOf(meetings), AI_USE.indexOf(ai)];
  if (indexes.some((i) => i < 0)) throw new Error('encodeProfile: unknown answer');
  const mask = JOB_ITEMS.reduce((bits, item, i) => (job.includes(item) ? bits | (1 << i) : bits), 0);
  return `${VERSION}${indexes[0]}${indexes[1]}${manager ? 1 : 0}${indexes[2]}${mask.toString(36).padStart(2, '0')}`;
}

// Returns the answers for a code, or null if the code isn't one we understand.
export function decodeProfile(code) {
  if (typeof code !== 'string' || !/^1[0-2][0-2][01][0-2][0-9a-z]{2}$/.test(code)) return null;
  const mask = parseInt(code.slice(5), 36);
  if (mask > 63) return null;
  return {
    workplace: WORKPLACES[Number(code[1])],
    meetings: MEETINGS[Number(code[2])],
    manager: code[3] === '1',
    ai: AI_USE[Number(code[4])],
    job: JOB_ITEMS.filter((_, i) => mask & (1 << i)),
  };
}

export function profileRules({ workplace, meetings, manager, ai, job }) {
  const exclude = new Set();
  const boost = new Map();
  const bands = new Map();

  if (workplace === 'remote') {
    exclude.add('office');
    exclude.add('commute');
    boost.set('video', 2);
  } else if (workplace === 'office') {
    boost.set('office', 2);
  } else {
    boost.set('commute', 2);
  }

  const meetingBand = Math.min(MEETINGS.indexOf(meetings) + (manager ? 1 : 0), BANDS.length - 1);
  bands.set('meetings', BANDS[meetingBand]);
  if (meetings === 'wall') boost.set('meetings', 2);
  if (manager) boost.set('manager', 2);

  if (ai === 'never') exclude.add('ai');
  if (ai === 'some') bands.set('ai', 'low');
  if (ai === 'heavy') {
    bands.set('ai', 'high');
    boost.set('ai', 2);
  }

  for (const item of JOB_ITEMS) {
    if (!job.includes(item)) exclude.add(item);
  }

  // Tags the person identifies with: used to make matching personas more likely.
  const favour = new Set([...boost.keys(), ...job]);

  return { exclude, boost, bands, favour, replaceBand: BANDS[AI_USE.indexOf(ai)] };
}

const WORKPLACE_TEXT = { office: 'office work', hybrid: 'hybrid work', remote: 'remote work' };
const MEETINGS_TEXT = { few: 'a few meetings', lots: 'a lot of meetings', wall: 'wall-to-wall meetings' };
const AI_TEXT = { never: 'no AI', some: 'some AI', heavy: 'AI all day' };

export function describeProfile({ workplace, meetings, manager, ai }) {
  return [WORKPLACE_TEXT[workplace], MEETINGS_TEXT[meetings], manager && 'managing people', AI_TEXT[ai]]
    .filter(Boolean)
    .join(', ');
}
