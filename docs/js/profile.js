// Survey answers for customised wraps (/custom/).
//
// Answers travel in the share link as a short code (`p`), so a tailored wrap
// replays identically for whoever opens the link. profileRules() turns the
// answers into what the generator understands: tags to exclude, tags to favour,
// and which third of a range ("band") to draw numbers from.
//
// Code versions:
//   v1 (7 chars):  1 · workplace · meetings · manager · ai · job mask (2 base36)
//   v2 (11 chars): 2 · the same six · inbox · home · team · tenure
// v1 links keep working: their newer answers decode as null, which changes nothing.

export const WORKPLACES = ['office', 'hybrid', 'remote'];
export const MEETINGS = ['few', 'lots', 'wall'];
export const AI_USE = ['never', 'some', 'heavy'];
export const JOB_ITEMS = ['spreadsheets', 'slides', 'tool', 'travel', 'printing', 'coffee'];
export const INBOX = ['hum', 'pinging', 'slot'];
export const HOME = ['nobody', 'pets', 'kids', 'cast']; // only asked for hybrid/remote; otherwise null
export const TEAM = ['hall', 'zones', 'sun'];
export const TENURE = ['new', 'settled', 'documentation'];

const BANDS = ['low', 'mid', 'high'];
const HOME_NOT_ASKED = 4;

export function encodeProfile(answers) {
  const { workplace, meetings, manager, ai, job, inbox = null, home = null, team = null, tenure = null } = answers;
  const indexes = [WORKPLACES.indexOf(workplace), MEETINGS.indexOf(meetings), AI_USE.indexOf(ai)];
  if (indexes.some((i) => i < 0)) throw new Error('encodeProfile: unknown answer');
  const mask = JOB_ITEMS.reduce((bits, item, i) => (job.includes(item) ? bits | (1 << i) : bits), 0);
  const v1Body = `${indexes[0]}${indexes[1]}${manager ? 1 : 0}${indexes[2]}${mask.toString(36).padStart(2, '0')}`;
  if (inbox === null) return `1${v1Body}`;

  const extra = [INBOX.indexOf(inbox), home === null ? HOME_NOT_ASKED : HOME.indexOf(home), TEAM.indexOf(team), TENURE.indexOf(tenure)];
  if (extra.some((i) => i < 0)) throw new Error('encodeProfile: unknown answer');
  return `2${v1Body}${extra.join('')}`;
}

// Returns the answers for a code, or null if the code isn't one we understand.
export function decodeProfile(code) {
  if (typeof code !== 'string') return null;
  const v1 = /^1[0-2][0-2][01][0-2][0-9a-z]{2}$/.test(code);
  const v2 = /^2[0-2][0-2][01][0-2][0-9a-z]{2}[0-2][0-4][0-2][0-2]$/.test(code);
  if (!v1 && !v2) return null;
  const mask = parseInt(code.slice(5, 7), 36);
  if (mask > 63) return null;
  const answers = {
    workplace: WORKPLACES[Number(code[1])],
    meetings: MEETINGS[Number(code[2])],
    manager: code[3] === '1',
    ai: AI_USE[Number(code[4])],
    job: JOB_ITEMS.filter((_, i) => mask & (1 << i)),
    inbox: null,
    home: null,
    team: null,
    tenure: null,
  };
  if (v2) {
    answers.inbox = INBOX[Number(code[7])];
    answers.home = Number(code[8]) === HOME_NOT_ASKED ? null : HOME[Number(code[8])];
    answers.team = TEAM[Number(code[9])];
    answers.tenure = TENURE[Number(code[10])];
  }
  return answers;
}

export function profileRules({ workplace, meetings, manager, ai, job, inbox = null, home = null, team = null, tenure = null }) {
  const exclude = new Set();
  const boost = new Map();
  const bands = new Map();
  const extraFavour = [];

  if (workplace === 'remote') {
    exclude.add('office');
    exclude.add('commute');
    boost.set('video', 2);
  } else if (workplace === 'office') {
    boost.set('office', 2);
    exclude.add('home');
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

  // Round-3 questions. null = not asked (or a v1 link): no effect.
  if (inbox !== null) {
    const band = BANDS[INBOX.indexOf(inbox)];
    bands.set('chat', band);
    bands.set('email', band);
    if (inbox === 'slot') {
      boost.set('chat', 2);
      boost.set('email', 2);
    }
  }
  if (home === 'nobody') exclude.add('home');
  if (home === 'pets') {
    exclude.add('kids');
    extraFavour.push('pets', 'home');
  }
  if (home === 'kids') {
    exclude.add('pets');
    extraFavour.push('kids', 'home');
  }
  if (home === 'cast') extraFavour.push('pets', 'kids', 'home');

  if (team === 'hall') exclude.add('timezones');
  if (team === 'zones') bands.set('timezones', 'mid');
  if (team === 'sun') {
    bands.set('timezones', 'high');
    boost.set('timezones', 2);
    boost.set('video', 2);
  }

  if (tenure === 'new') {
    exclude.add('veteran');
    extraFavour.push('newbie');
  }
  if (tenure === 'documentation') {
    exclude.add('newbie');
    extraFavour.push('veteran');
  }
  if (tenure === 'settled') {
    exclude.add('newbie');
    exclude.add('veteran');
  }

  // Favoured tags make matching jokes and pool items more likely.
  for (const tag of extraFavour) if (!boost.has(tag)) boost.set(tag, 2);
  const favour = new Set([...boost.keys(), ...job]);

  return { exclude, boost, bands, favour, replaceBand: BANDS[AI_USE.indexOf(ai)] };
}

const WORKPLACE_TEXT = { office: 'office work', hybrid: 'hybrid work', remote: 'remote work' };
const MEETINGS_TEXT = { few: 'a few meetings', lots: 'a lot of meetings', wall: 'wall-to-wall meetings' };
const AI_TEXT = { never: 'no AI', some: 'some AI', heavy: 'AI all day' };
const INBOX_TEXT = { slot: 'a slot-machine inbox' };
const HOME_TEXT = { pets: 'pets on calls', kids: 'kids on calls', cast: 'the full cast on calls' };
const TEAM_TEXT = { zones: 'a few time zones', sun: 'a team the sun never sets on' };
const TENURE_TEXT = { new: 'new here', documentation: 'the company documentation' };

export function describeProfile({ workplace, meetings, manager, ai, inbox = null, home = null, team = null, tenure = null }) {
  return [
    WORKPLACE_TEXT[workplace],
    MEETINGS_TEXT[meetings],
    manager && 'managing people',
    AI_TEXT[ai],
    INBOX_TEXT[inbox],
    HOME_TEXT[home],
    TEAM_TEXT[team],
    TENURE_TEXT[tenure],
  ]
    .filter(Boolean)
    .join(', ');
}
