// The page: lobby, the call, slides, navigation and sharing.
// All randomness lives in wrap.js. This file only draws what it returns.

import * as content from './content/index.js';
import { generateWrap, THEME_COUNT } from './wrap.js';
import { newSeed, parseCode, toCode } from './rng.js';
import { fmt, fmt1 } from './format.js';
import { decodeProfile } from './profile.js';
import { readLink, linkHash, COLOURS } from './link.js';
import { ownCodes, rememberOwn } from './session.js';
import { figureFor, oneIn } from './figure.js';

const { notetakerStatuses } = content;
const STAT_DEFS = new Map(content.stats.map((stat) => [stat.id, stat]));
const THEMES = ['blue', 'yellow', 'red', 'green', 'pink'].slice(0, THEME_COUNT);
const UTM = 'utm_source=corporate_wrapped&utm_medium=referral';
// The summary slide's two ways to a new wrap.
const NEXT_WRAP_LABELS = { random: 'Surprise me', tailored: 'Make it about me' };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const $ = (id) => document.getElementById(id);
const ui = {
  lobby: $('lobby'),
  lobbyLede: $('lobby-lede'),
  lobbyTailored: $('lobby-tailored'),
  lobbyMeta: $('lobby-meta'),
  lobbyCredits: $('lobby-credits'),
  previewVideo: $('preview-video'),
  previewLabel: $('preview-label'),
  lobbyMic: $('lobby-mic'),
  lobbyMicLabel: $('lobby-mic-label'),
  lobbyCam: $('lobby-cam'),
  joinActions: $('join-actions'),
  joinHelp: $('join-help'),
  makeOwn: $('make-own'),
  skipRandom: $('skip-random'),
  summaryActions: $('summary-actions'),
  creditsBox: document.querySelector('.call-credits'),
  join: $('join'),
  call: $('call'),
  meetingTitle: $('meeting-title'),
  timer: $('timer'),
  screen: $('screen'),
  tiles: $('tiles'),
  callCredits: $('call-credits'),
  mic: $('mic'),
  micLabel: $('mic-label'),
  mutePill: $('mute-pill'),
  prev: $('prev'),
  next: $('next'),
  leave: $('leave'),
  leaveDialog: $('leave-dialog'),
};

// `answers` are the /custom/ survey answers behind a tailored wrap, or null.
const state = { wrap: null, answers: null, shared: false, colour: null, joinMuted: false, slides: [], index: 0, timerId: null };

// ── Tiny DOM helper ──────────────────────────────────────────────────────────

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'style') node.style.cssText = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

const withUtm = (url) => `${url}${url.includes('?') ? '&' : '?'}${UTM}`;

// ── Seeds and the URL ────────────────────────────────────────────────────────

// Reads the wrap from the URL. `fresh` makes a new wrap but keeps the current
// survey answers, so "New wrap" on a tailored wrap stays tailored. `push` gives the
// new wrap its own history entry, so Back returns to the previous one.
function loadWrap({ fresh = false, push = false, view = history.state?.view ?? null } = {}) {
  const link = readLink(location.hash, location.search);
  let seed = fresh ? null : parseCode(link.code);
  const answers = fresh ? state.answers : decodeProfile(link.profile);
  let shared = false;
  // A link replays the joke pool it was made with (no `v` = the first live pool);
  // new wraps use the latest one.
  let version = content.CONTENT_VERSION;
  if (seed === null) {
    seed = newSeed();
    rememberOwn(toCode(seed));
  } else {
    shared = !ownCodes().includes(toCode(seed));
    version = Math.min(link.version ?? 1, content.CONTENT_VERSION);
  }
  state.wrap = generateWrap(seed, content, answers, version);
  state.answers = answers;
  state.colour = fresh ? null : link.colour;
  state.shared = shared;
  state.slides = buildSlides(state.wrap);
  state.index = 0;
  writeLink({ push, view });
}

// Puts the current wrap (and its card colour) in the address bar, ready to share.
// History entries remember whether they are the lobby or the call (`view`).
function writeLink({ push = false, view = history.state?.view ?? null } = {}) {
  const { code, profile, version } = state.wrap;
  const url = `${location.pathname}${linkHash(code, profile, { version, colour: state.colour })}`;
  const entry = view ? { view } : null;
  if (push) history.pushState(entry, '', url);
  else history.replaceState(entry, '', url);
}

// ── Lobby ────────────────────────────────────────────────────────────────────

const LOBBY_HELP = {
  random: 'Join for a random year. Make it about me asks 9 quick questions first, so the jokes fit your job.',
  shared: 'Or skip theirs. Surprise me starts a random year of your own. Make it about me asks 9 quick questions first.',
  tailored: 'Answers not quite right? Make it about me reopens the survey with them filled in.',
};

// The survey link: on your own tailored wrap it opens with your answers filled in,
// never with a colleague's.
const surveyHref = (wrap) => (!state.shared && wrap.profile ? `custom/#p=${wrap.profile}` : 'custom/');

function renderLobby() {
  const { wrap } = state;
  const people = wrap.participants.filter((p) => !p.bot).map((p) => p.name);

  ui.lobbyLede.textContent = state.shared
    ? 'A colleague shared their 2026 with you. Every number in it is made up, just like yours will be.'
    : 'Your year at the office, presented in one meeting that could have been an email.';
  ui.lobbyTailored.hidden = !wrap.tailoredTo;
  ui.lobbyTailored.textContent = wrap.tailoredTo ? `Tailored to: ${wrap.tailoredTo}.` : '';
  ui.lobbyMeta.textContent = `“${wrap.meetingTitle}” has started. ${people[0]}, ${people[1]} and the AI notetaker are already in the call.`;
  ui.join.textContent = state.shared ? 'Join and see their 2026' : 'Join and see my 2026';
  // Every lobby offers your own tailored wrap; someone else's also offers a random one.
  ui.skipRandom.hidden = !state.shared;
  ui.makeOwn.href = surveyHref(wrap);
  ui.joinActions.classList.toggle('is-shared', state.shared);
  ui.joinHelp.textContent = state.shared
    ? LOBBY_HELP.shared
    : wrap.profile ? LOBBY_HELP.tailored : LOBBY_HELP.random;

  ui.previewVideo.querySelector('img')?.remove();
  if (wrap.lobbyPhoto) {
    const img = el('img', { src: wrap.lobbyPhoto.file, alt: wrap.lobbyPhoto.alt });
    img.addEventListener('error', () => img.remove());
    ui.previewVideo.prepend(img);
  }
  ui.lobbyCredits.replaceChildren(...creditLine(wrap.lobbyPhoto ? [wrap.lobbyPhoto] : [], 'Background'));
}

function showLobby() {
  stopTimer();
  ui.call.hidden = true;
  ui.lobby.hidden = false;
  setMuted(false);
  renderLobby();
}

// ── The call ─────────────────────────────────────────────────────────────────

function joinCall() {
  // Joining is a step in history: Back leaves the call for the lobby, not the site.
  if (history.state?.view !== 'call') history.pushState({ view: 'call' }, '', location.href);
  ui.lobby.hidden = true;
  ui.call.hidden = false;
  ui.meetingTitle.textContent = state.wrap.meetingTitle;
  renderTiles();
  startTimer(state.wrap.timerStart);
  setMuted(state.joinMuted);
  show(0, { focus: true });
}

function renderTiles() {
  const { participants } = state.wrap;
  ui.tiles.replaceChildren(
    ...participants.map((p) => {
      const tile = el('li', { class: `tile${p.bot ? ' tile-bot' : ''}${!p.bot && !p.photo ? ' tile-no-photo' : ''}` });
      if (p.bot) {
        tile.append(
          el('span', { class: 'bot-avatar', 'aria-hidden': 'true' },
            el('span', { class: 'bot-face' }, 'AI'),
            el('span', { class: 'bot-meter' }, el('span'), el('span'), el('span')),
          ),
        );
      } else {
        if (p.photo) {
          const img = el('img', { src: p.photo.file, alt: '', loading: 'lazy' });
          img.addEventListener('error', () => {
            img.remove();
            tile.classList.add('tile-no-photo');
          });
          tile.append(img);
        }
        tile.append(el('span', { class: 'tile-initials', 'aria-hidden': 'true' }, el('span', {}, p.initials)));
      }
      tile.append(
        el('p', { class: 'tile-name' },
          el('span', { class: 'tile-who' }, p.name),
          el('span', { class: 'tile-status', 'data-status': p.bot ? 'bot' : null }, p.status),
        ),
      );
      return tile;
    }),
  );

  const photos = participants.map((p) => p.photo).filter(Boolean);
  ui.callCredits.replaceChildren(...creditLine(photos, 'Backgrounds'));
}

// "Backgrounds: photos by A and B on Unsplash", with links as Unsplash asks.
function creditLine(photos, noun) {
  if (photos.length === 0) return [];
  const names = photos.map((p) =>
    el('a', { href: withUtm(p.photographerUrl), target: '_blank', rel: 'noopener' }, p.photographer),
  );
  const joined = names.flatMap((name, i) => (i === 0 ? [name] : [i === names.length - 1 ? ' and ' : ', ', name]));
  return [
    `${noun}: ${photos.length === 1 ? 'photo' : 'photos'} by `,
    ...joined,
    ' on ',
    el('a', { href: withUtm('https://unsplash.com/'), target: '_blank', rel: 'noopener' }, 'Unsplash'),
  ];
}

function startTimer(startSeconds) {
  stopTimer();
  let seconds = startSeconds;
  const draw = () => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    ui.timer.textContent = `${h}:${m}:${s}`;
  };
  draw();
  state.timerId = setInterval(() => {
    seconds += 1;
    draw();
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function setMuted(muted) {
  ui.mic.setAttribute('aria-pressed', String(muted));
  ui.micLabel.textContent = muted ? 'Unmute' : 'Mute';
  ui.mutePill.textContent = muted ? 'You’re on mute' : '';
}

// ── Slides ───────────────────────────────────────────────────────────────────

// Slide order: intro, then the stats with a Wrapped-style slide after every
// second one, then top 5, persona and summary. Colours rotate so neighbouring
// slides never share a theme. `count` is the number that counts up, if any.
function buildSlides(wrap) {
  let themeIndex = 0;
  const nextTheme = () => THEMES[(wrap.themeOffset + themeIndex++) % THEMES.length];
  const slides = [{ kind: 'intro', render: introSlide }];
  const formats = [...wrap.wrappedSlides];
  const pushFormat = () => {
    const format = formats.shift();
    const theme = nextTheme();
    slides.push({ kind: 'format', count: formatCount(format), render: (n, t) => formatSlide(format, theme, n, t) });
  };

  wrap.stats.forEach((stat, i) => {
    if (stat.screen === 'spreadsheet') {
      slides.push({ kind: 'stat', count: stat, render: (n, t) => sheetSlide(stat, n, t) });
    } else {
      const theme = nextTheme();
      slides.push({ kind: 'stat', count: stat, render: (n, t) => statSlide(stat, theme, n, t) });
    }
    if (i % 2 === 1 && formats.length) pushFormat();
  });
  while (formats.length) pushFormat();

  const phrasesTheme = nextTheme();
  const personaTheme = nextTheme();
  const summaryTheme = nextTheme();
  slides.push({ kind: 'phrases', render: (n, t) => phrasesSlide(phrasesTheme, n, t) });
  slides.push({ kind: 'persona', render: (n, t) => personaSlide(personaTheme, n, t) });
  slides.push({ kind: 'summary', theme: summaryTheme, render: (n, t) => summarySlide(n, t, summaryTheme) });
  return slides;
}

function formatCount(format) {
  if (format.kind === 'top-percent') return { value: format.percent, display: format.display };
  if (format.kind === 'work-age') return { value: format.age, display: String(format.age) };
  return null;
}

// The Wrapped-style slides: top 0.4%, top genres, top collaborator, work age, aura, on repeat.
function formatSlide(format, theme, index, total) {
  // Slides with a note show it in a right-hand column on wide screens.
  const split = ['top-percent', 'top-collaborator', 'work-age', 'on-repeat'].includes(format.kind) ? ' slide-split' : '';
  const slide = (...children) => el('article', { class: `slide theme-${theme} format-${format.kind}${split}` }, ...children, footer(index, total));
  const big = (display) => el('p', { class: 'big', 'aria-hidden': 'true', style: `--chars:${display.length}` }, display);
  switch (format.kind) {
    case 'top-percent':
      return slide(
        el('p', { class: 'lead' }, format.lead),
        big(format.display),
        el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${format.display} `), marked(format.label)),
        // A crowd of 100 squares with you as the one in colour.
        el('div', { class: 'crowd' },
          el('div', { class: 'figure figure-grid figure-crowd', 'aria-hidden': 'true' },
            Array.from({ length: 100 }, (_, i) => el('span', { class: i === 0 ? 'you' : null }))),
          el('p', { class: 'figure-caption' }, `That's 1 in ${fmt(oneIn(format.percent))}.`),
        ),
      );
    case 'top-genres':
      return slide(
        el('h2', { class: 'title' }, 'Your top work genres'),
        el('ol', { class: 'ranking ranking-genres' }, format.genres.map((g) => el('li', {}, el('span', {}, g)))),
      );
    case 'top-collaborator':
      return slide(
        el('p', { class: 'lead' }, 'Your top collaborator'),
        el('h2', { class: 'title title-xl' }, marked(format.name)),
        el('p', { class: 'quip' }, format.text),
      );
    case 'work-age':
      return slide(
        el('p', { class: 'lead' }, 'Your work age'),
        big(String(format.age)),
        el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${format.age} `), marked('years old, professionally')),
        el('p', { class: 'quip' }, format.quip),
      );
    case 'meeting-aura':
      return slide(
        el('p', { class: 'lead' }, 'Your meeting aura'),
        el('ul', { class: 'aura' },
          format.colours.map((c) =>
            el('li', {},
              el('span', { class: 'aura-swatch', 'aria-hidden': 'true', style: `--swatch:${c.hex}` }),
              el('span', { class: 'aura-text' }, el('strong', { class: 'aura-name' }, c.name), el('span', {}, `: ${c.meaning}.`)),
            ),
          ),
        ),
      );
    case 'on-repeat':
      return slide(
        el('p', { class: 'lead' }, 'Your most-replayed meeting'),
        el('h2', { class: 'title' }, marked(`“${format.meeting}”`)),
        el('p', { class: 'quip' }, format.quip),
      );
    default:
      return slide(el('p', { class: 'lead' }, ''));
  }
}

function footer(index, total, left = 'Confidential. Do not forward.') {
  return el('footer', { class: 'slide-foot' },
    el('span', { 'aria-hidden': left.startsWith('Confidential') ? 'true' : null }, left),
    el('span', {}, `Slide ${index + 1} of ${total}`),
  );
}

// Bare counts ("times") read better number-first: "412 / times you asked “Can you hear me?”".
const isBareCount = (stat) => stat.label === 'time' || stat.label === 'times';

function statHeadline(stat) {
  const hidden = el('span', { class: 'visually-hidden' }, `${stat.display} `);
  if (isBareCount(stat)) return [bigNumber(stat), el('p', { class: 'label' }, hidden, marked(stat.short))];
  return [el('p', { class: 'lead' }, stat.lead), bigNumber(stat), el('p', { class: 'label' }, hidden, marked(stat.label))];
}

// A highlighter mark in the slide's colour.
const marked = (text) => el('span', { class: 'hl' }, text);

// A small picture of the number (see figure.js): one square per unit, a 10 by 10
// grid for percentages, or a line from the joke's lowest to highest value.
function numberFigure(stat) {
  const def = STAT_DEFS.get(stat.id);
  if (!def) return null;
  const figure = figureFor(def, stat.value);
  if (figure.kind === 'range') {
    return el('div', { class: 'figure figure-range', style: `--at:${figure.position.toFixed(3)}` },
      el('div', { class: 'range-track', 'aria-hidden': 'true' }, el('span', { class: 'range-you' }, 'You')),
      el('p', { class: 'range-ends', 'aria-hidden': 'true' }, el('span', {}, fmt(figure.min)), el('span', {}, fmt(figure.max))),
      el('p', { class: 'figure-caption' }, figure.caption),
    );
  }
  const filled = figure.kind === 'waffle' ? figure.filled : figure.count;
  const cells = figure.kind === 'waffle' ? 100 : Math.ceil(filled / 10) * 10;
  return el('div', { class: `figure figure-grid figure-${figure.kind}`, 'aria-hidden': 'true' },
    Array.from({ length: cells }, (_, i) => el('span', { class: i < filled ? 'on' : null })),
  );
}

function bigNumber(stat) {
  const short = stat.display.length <= 3 ? ' big-short' : '';
  return el('p', { class: `big${short}`, 'aria-hidden': 'true', style: `--chars:${stat.display.length}` }, stat.display);
}

function introSlide(index, total) {
  return el('article', { class: 'slide slide-split theme-yellow' },
    el('p', { class: 'lead' }, 'Welcome back,'),
    el('h2', { class: 'title' }, marked(state.wrap.jobTitle)),
    el('p', { class: 'quip' }, 'Here is your 2026, as nobody requested it. Please hold all questions until the end.'),
    footer(index, total),
  );
}

// Number on the left, quip on the right (stacked on phones).
function statSlide(stat, theme, index, total) {
  return el('article', { class: `slide stat-slide theme-${theme}` },
    el('div', { class: 'stat-main' }, statHeadline(stat)),
    el('div', { class: 'stat-side' },
      el('p', { class: 'quip' }, stat.quip),
      stat.citation &&
        el('p', { class: 'citation' },
          el('a', { href: stat.citation.href, target: '_blank', rel: 'noopener' }, stat.citation.label),
        ),
      numberFigure(stat),
    ),
    footer(index, total),
  );
}

function sheetSlide(stat, index, total) {
  const columns = ['', 'A', 'B', 'C', 'D', 'E'];
  const cells = [
    ...columns.map((c) => el('span', { class: 'sheet-head' }, c)),
    ...stat.grid.flatMap((row, r) => [
      el('span', { class: 'sheet-head' }, String(r + 1)),
      ...row.map((value) => el('span', { class: value.startsWith('#') ? 'sheet-error' : null }, value)),
    ]),
  ];
  return el('article', { class: 'slide sheet' },
    el('div', { class: 'sheet-bar' },
      el('span', { class: 'sheet-ref' }, 'C4'),
      el('span', { class: 'sheet-fx', 'aria-hidden': 'true' }, 'fx'),
      el('span', { class: 'sheet-formula' }, stat.formula),
    ),
    el('div', { class: 'sheet-grid', 'aria-hidden': 'true' }, cells),
    el('div', { class: 'sheet-cell' }, statHeadline(stat)),
    el('aside', { class: 'sheet-note' }, el('span', { class: 'visually-hidden' }, 'Comment: '), stat.quip),
    footer(index, total),
  );
}

function phrasesSlide(theme, index, total) {
  return el('article', { class: `slide theme-${theme}` },
    el('h2', { class: 'title' }, 'Your top 5 phrases of 2026'),
    // Each phrase gets a highlighter bar as long as its share of the top count.
    el('ol', { class: 'ranking ranking-bars' },
      state.wrap.topPhrases.map((p) =>
        el('li', { style: `--share:${(p.count / state.wrap.topPhrases[0].count).toFixed(3)}` },
          el('span', { class: 'phrase' }, `“${p.text}”`), el('span', { class: 'count' }, `${fmt(p.count)} times`)),
      ),
    ),
    footer(index, total),
  );
}

function personaSlide(theme, index, total) {
  const { persona } = state.wrap;
  return el('article', { class: `slide slide-split theme-${theme}` },
    el('p', { class: 'lead' }, 'Your 2026 work persona'),
    el('h2', { class: 'title title-xl' }, marked(persona.name)),
    el('p', { class: 'quip' }, persona.description),
    footer(index, total),
  );
}

// ── Summary card ─────────────────────────────────────────────────────────────
// The card is what people screenshot: it holds only the wrap. Its actions live
// in a panel below the slide (renderSummaryActions).

const COLOUR_NAMES = {
  blue: 'Synergy Blue',
  yellow: 'Highlighter Yellow',
  red: 'Conflict Red',
  green: 'Spreadsheet Green',
  pink: 'Sticky-Note Pink',
  paper: 'Paper',
};

// The name on the card stays on this screen: it's never put in the link.
const nameKey = () => `corporate-wrapped:name:${state.wrap.code}`;
function readName() {
  try {
    return sessionStorage.getItem(nameKey()) ?? '';
  } catch {
    return '';
  }
}
function saveName(name) {
  try {
    sessionStorage.setItem(nameKey(), name);
  } catch {
    // No storage: the name just won't survive a reload.
  }
}
const cardKicker = (name) => (name.trim() ? `${name.trim()}’s Corporate Wrapped 2026` : 'Corporate Wrapped 2026');

function summarySlide(index, total, defaultTheme) {
  const { wrap } = state;
  const theme = state.colour ?? defaultTheme;
  const picks = wrap.stats.filter((s) => wrap.summaryStatIds.includes(s.id));
  return el('article', { class: `slide summary theme-${theme}` },
    el('p', { class: 'summary-kicker' }, cardKicker(state.shared ? '' : readName())),
    el('h2', { class: 'summary-title' }, wrap.jobTitle),
    el('p', { class: 'summary-persona' }, el('span', { class: 'summary-persona-label' }, 'Work persona: '), wrap.persona.name),
    el('ul', { class: 'summary-stats' }, picks.map((s) => el('li', {}, el('strong', {}, s.display), ` ${s.short}`))),
    el('p', { class: 'summary-line' }, 'Top phrase: ', el('strong', {}, `“${wrap.topPhrases[0].text}”`)),
    el('p', { class: 'summary-line' },
      'Parts of your job AI can’t do: ', el('strong', {}, `${wrap.replaceability.cantDo}%`), `. ${wrap.replaceability.quip}`,
    ),
    footer(index, total, 'wrapped.by-benny.de'),
  );
}

function renderSummaryActions(defaultTheme) {
  const { wrap } = state;
  const current = state.colour ?? defaultTheme;
  const status = el('p', { class: 'share-status', role: 'status' });
  // Two ways to the next wrap: fully random, or via the survey.
  const swatches = COLOURS.map((colour) =>
    el('button', {
      class: `swatch swatch-${colour}`,
      type: 'button',
      'aria-label': `Card colour: ${COLOUR_NAMES[colour]}`,
      'aria-pressed': String(colour === current),
      onclick: () => {
        state.colour = colour;
        writeLink();
        show(state.index);
        ui.summaryActions.querySelector(`.swatch-${colour}`)?.focus();
      },
    }),
  );
  const nameHint = (name) => status.replaceChildren(name.trim() ? 'Your name stays on this screen. It is not in the link.' : '');
  const nameInput = el('input', {
    class: 'name-input',
    type: 'text',
    maxlength: '24',
    value: readName(),
    placeholder: 'Add your name',
    'aria-label': 'Name on the card. It stays on your screen and is never shared.',
    oninput: (event) => {
      saveName(event.target.value);
      const kicker = ui.screen.querySelector('.summary-kicker');
      if (kicker) kicker.textContent = cardKicker(event.target.value);
      nameHint(event.target.value);
    },
    // The hint is for while you type; afterwards the card needs the room. A long
    // name can also take the title onto another line.
    onblur: () => { nameHint(''); fitSummary(); },
  });
  const share = (label, kind) => el('button', { class: `btn ${kind}`, type: 'button', onclick: () => shareWrap(status) }, label);
  const surprise = (kind) => el('button', { class: `btn ${kind}`, type: 'button', onclick: newRandomWrap }, NEXT_WRAP_LABELS.random);
  const makeOwn = (kind) => el('a', { class: `btn ${kind}`, href: surveyHref(wrap) }, NEXT_WRAP_LABELS.tailored);
  // A colleague's wrap ends on getting your own; yours ends on sharing it.
  const actions = state.shared
    ? [makeOwn('btn-primary'), surprise('btn-quiet'), share('Share this wrap', 'btn-quiet')]
    : [share('Share my wrap', 'btn-primary'), surprise('btn-quiet'), makeOwn('btn-quiet')];
  ui.summaryActions.replaceChildren(
    el('div', { class: `actions-row${state.shared ? ' actions-shared' : ''}` }, actions),
    el('div', { class: 'actions-row actions-personalise' },
      el('div', { class: 'swatches', role: 'group', 'aria-label': 'Card colour' }, swatches),
      state.shared ? null : nameInput,
    ),
    status,
  );
}

// Small phones: when the summary card can't show everything above its buttons, it
// grows to fit (.is-tall in styles.css) and the page scrolls down to the buttons,
// so a screenshot of the card shows all of it. Phones where it fits are unchanged.
function fitSummary({ keepTall = false } = {}) {
  if (!keepTall) ui.call.classList.remove('is-tall');
  const card = ui.screen.querySelector('.summary');
  if (card && card.scrollHeight > card.clientHeight + 1) ui.call.classList.add('is-tall');
}
// A phone browser's toolbar sliding away while you scroll changes only the height:
// then the card may grow, but it never shrinks back under your thumb. Turning the
// phone changes the width and fits it afresh.
let fitWidth = window.innerWidth;
window.addEventListener('resize', () => {
  fitSummary({ keepTall: window.innerWidth === fitWidth && ui.call.classList.contains('is-summary') });
  fitWidth = window.innerWidth;
});
document.fonts?.ready.then(() => fitSummary());

function show(index, { focus = false } = {}) {
  const total = state.slides.length;
  state.index = Math.max(0, Math.min(index, total - 1));
  const slide = state.slides[state.index];
  const node = slide.render(state.index, total);
  ui.screen.replaceChildren(node);

  const isSummary = slide.kind === 'summary';
  ui.prev.disabled = state.index === 0;
  ui.next.disabled = state.index === total - 1;
  // On the last slide the actions take over: no dead "Next slide" under them.
  if (isSummary && document.activeElement === ui.next) ui.screen.focus({ preventScroll: true });
  ui.next.hidden = isSummary;
  // Phones hide the tiles there so the card fits (see styles.css).
  ui.call.classList.toggle('is-summary', isSummary);

  // The summary's actions live below the card, so screenshots of the card stay clean.
  ui.summaryActions.hidden = !isSummary;
  if (isSummary) renderSummaryActions(slide.theme);
  fitSummary();

  const botStatus = ui.tiles.querySelector('[data-status="bot"]');
  if (botStatus) {
    const start = notetakerStatuses.indexOf(state.wrap.participants[0].status);
    botStatus.textContent = notetakerStatuses[(Math.max(start, 0) + state.index) % notetakerStatuses.length];
  }

  if (slide.count) countUp(node.querySelector('.big'), slide.count);
  if (focus) ui.screen.focus({ preventScroll: true });
}

function go(step) {
  const target = state.index + step;
  if (target < 0 || target >= state.slides.length) return;
  show(target);
}

// The big number counts up once when its slide appears.
function countUp(node, stat) {
  if (!node || reducedMotion.matches) return;
  const isPercent = stat.display.endsWith('%');
  const format = isPercent ? (v) => `${fmt1(v)}%` : (v) => fmt(v);
  const started = performance.now();
  const duration = 900;
  const tick = (now) => {
    if (!node.isConnected) return;
    const t = Math.min(1, (now - started) / duration);
    node.textContent = t < 1 ? format(stat.value * (1 - (1 - t) ** 3)) : stat.display;
    if (t < 1) requestAnimationFrame(tick);
  };
  node.textContent = format(0);
  requestAnimationFrame(tick);
}

// ── Sharing and new wraps ────────────────────────────────────────────────────

async function shareWrap(status) {
  const url = location.href;
  const data = {
    title: 'Corporate Wrapped 2026',
    text: `${state.shared ? 'A' : 'My'} Corporate Wrapped 2026: ${state.wrap.persona.name}. Yours is one click away.`,
    url,
  };
  if (navigator.share) {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    status.replaceChildren('Link copied.');
  } catch {
    const field = el('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Link to this wrap' });
    status.replaceChildren('Copy this link:', field);
    field.select();
  }
}

// A fresh, fully random wrap: drops any survey answers. Back returns to the old one.
function newRandomWrap() {
  state.answers = null;
  loadWrap({ fresh: true, push: true, view: 'call' });
  ui.meetingTitle.textContent = state.wrap.meetingTitle;
  renderTiles();
  startTimer(state.wrap.timerStart);
  show(0, { focus: true });
}

// ── Events ───────────────────────────────────────────────────────────────────

ui.join.addEventListener('click', joinCall);
ui.prev.addEventListener('click', () => go(-1));
ui.next.addEventListener('click', () => go(1));
ui.mic.addEventListener('click', () => setMuted(ui.mic.getAttribute('aria-pressed') !== 'true'));

ui.leave.addEventListener('click', () => ui.leaveDialog.showModal());
ui.leaveDialog.addEventListener('close', () => {
  if (ui.leaveDialog.returnValue === 'leave') {
    // Leaving is the same step back as the browser's Back button (see popstate below).
    if (history.state?.view === 'call') history.back();
    else leaveCall();
  }
  ui.leaveDialog.returnValue = '';
});

function leaveCall() {
  showLobby();
  ui.join.focus();
}

// Back from the call returns to the lobby. Between wraps, the hashchange handler takes over.
window.addEventListener('popstate', (event) => {
  if (ui.call.hidden || event.state?.view === 'call') return;
  if (ui.leaveDialog.open) ui.leaveDialog.close();
  leaveCall();
});

// Tap the left third of the slide to go back, anywhere else to go forward.
ui.screen.addEventListener('click', (event) => {
  if (event.target.closest('a, button, input, .summary')) return;
  // A click outside the open credits popover just closes it.
  if (ui.creditsBox.open) {
    ui.creditsBox.open = false;
    return;
  }
  if (window.getSelection()?.toString()) return;
  const { left, width } = ui.screen.getBoundingClientRect();
  go(event.clientX - left < width / 3 ? -1 : 1);
});

// The left third goes back: show it with the cursor.
ui.screen.addEventListener('mousemove', (event) => {
  const { left, width } = ui.screen.getBoundingClientRect();
  ui.screen.classList.toggle('is-back', event.clientX - left < width / 3 && state.index > 0);
});

// ── Lobby: device toggles and skipping a colleague's wrap ───────────────────

ui.lobbyMic.addEventListener('click', () => {
  state.joinMuted = !state.joinMuted;
  ui.lobbyMic.setAttribute('aria-pressed', String(state.joinMuted));
  ui.lobbyMicLabel.textContent = state.joinMuted ? 'Join muted' : 'Mic on';
});

ui.lobbyCam.addEventListener('click', () => {
  const on = ui.lobbyCam.getAttribute('aria-pressed') !== 'true';
  ui.lobbyCam.setAttribute('aria-pressed', String(on));
  ui.previewVideo.classList.toggle('is-background-off', !on);
  ui.previewLabel.textContent = on ? 'Camera off. Background on.' : 'Camera off. Background off. Bold.';
});

ui.skipRandom.addEventListener('click', () => {
  state.answers = null;
  loadWrap({ fresh: true, push: true, view: null }); // Back returns to the colleague's wrap
  renderLobby();
  ui.join.focus();
});

document.addEventListener('keydown', (event) => {
  if (ui.call.hidden || ui.leaveDialog.open) return;
  if (event.target.closest?.('input, textarea')) return; // typing a name, not changing slides
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape' && ui.creditsBox.open) {
    ui.creditsBox.open = false;
    ui.creditsBox.querySelector('summary').focus();
    return;
  }
  const onControl = event.target.closest?.('a, button, input, textarea, select, summary');
  if (event.key === 'ArrowRight' || event.key === 'PageDown') {
    event.preventDefault();
    go(1);
  } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault();
    go(-1);
  } else if ((event.key === ' ' || event.key === 'Enter') && !onControl) {
    event.preventDefault();
    go(1);
  }
});

// Someone pasted another wrap link into this tab.
window.addEventListener('hashchange', () => {
  loadWrap();
  showLobby();
});

loadWrap({ view: null }); // a fresh page always opens in the lobby
renderLobby();

// Clicking anywhere outside the open credits popover closes it.
document.addEventListener('click', (event) => {
  if (ui.creditsBox.open && !event.target.closest('.call-credits')) ui.creditsBox.open = false;
});
