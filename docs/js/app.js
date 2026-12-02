// The page: lobby, the call, slides, navigation and sharing.
// All randomness lives in wrap.js. This file only draws what it returns.

import * as content from './content/index.js';
import { generateWrap, THEME_COUNT } from './wrap.js';
import { newSeed, parseCode, toCode } from './rng.js';
import { fmt, fmt1 } from './format.js';
import { decodeProfile } from './profile.js';
import { readLink, linkHash } from './link.js';
import { ownCodes, rememberOwn } from './session.js';

const { notetakerStatuses } = content;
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
const state = { wrap: null, answers: null, shared: false, slides: [], index: 0, timerId: null };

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
// survey answers, so "New wrap" on a tailored wrap stays tailored.
function loadWrap({ fresh = false } = {}) {
  const link = readLink(location.hash, location.search);
  let seed = fresh ? null : parseCode(link.code);
  const answers = fresh ? state.answers : decodeProfile(link.profile);
  let shared = false;
  if (seed === null) {
    seed = newSeed();
    rememberOwn(toCode(seed));
  } else {
    shared = !ownCodes().includes(toCode(seed));
  }
  state.wrap = generateWrap(seed, content, answers);
  state.answers = answers;
  history.replaceState(null, '', `${location.pathname}${linkHash(state.wrap.code, state.wrap.profile)}`);
  state.shared = shared;
  state.slides = buildSlides(state.wrap);
  state.index = 0;
}

// ── Lobby ────────────────────────────────────────────────────────────────────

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
  ui.lobby.hidden = true;
  ui.call.hidden = false;
  ui.meetingTitle.textContent = state.wrap.meetingTitle;
  renderTiles();
  startTimer(state.wrap.timerStart);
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
  slides.push({ kind: 'phrases', render: (n, t) => phrasesSlide(phrasesTheme, n, t) });
  slides.push({ kind: 'persona', render: (n, t) => personaSlide(personaTheme, n, t) });
  slides.push({ kind: 'summary', render: summarySlide });
  return slides;
}

function formatCount(format) {
  if (format.kind === 'top-percent') return { value: format.percent, display: format.display };
  if (format.kind === 'work-age') return { value: format.age, display: String(format.age) };
  return null;
}

// The Wrapped-style slides: top 0.4%, top genres, top collaborator, work age, aura, on repeat.
function formatSlide(format, theme, index, total) {
  const slide = (...children) => el('article', { class: `slide theme-${theme} format-${format.kind}` }, ...children, footer(index, total));
  const big = (display) => el('p', { class: 'big', 'aria-hidden': 'true', style: `--chars:${display.length}` }, display);
  switch (format.kind) {
    case 'top-percent':
      return slide(
        el('p', { class: 'lead' }, format.lead),
        big(format.display),
        el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${format.display} `), format.label),
      );
    case 'top-genres':
      return slide(
        el('h2', { class: 'title' }, 'Your top work genres'),
        el('ol', { class: 'ranking ranking-genres' }, format.genres.map((g) => el('li', {}, el('span', {}, g)))),
      );
    case 'top-collaborator':
      return slide(
        el('p', { class: 'lead' }, 'Your top collaborator'),
        el('h2', { class: 'title title-xl' }, format.name),
        el('p', { class: 'quip' }, format.text),
      );
    case 'work-age':
      return slide(
        el('p', { class: 'lead' }, 'Your work age'),
        big(String(format.age)),
        el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${format.age} `), 'years old, professionally'),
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
        el('h2', { class: 'title' }, `“${format.meeting}”`),
        el('p', { class: 'quip' }, format.quip),
      );
    default:
      return slide(el('p', { class: 'lead' }, ''));
  }
}

function footer(index, total) {
  return el('footer', { class: 'slide-foot' },
    el('span', {}, 'Confidential. Do not forward.'),
    el('span', {}, `Slide ${index + 1} of ${total}`),
  );
}

function bigNumber(stat) {
  return [
    el('p', { class: 'big', 'aria-hidden': 'true', style: `--chars:${stat.display.length}` }, stat.display),
  ];
}

function introSlide(index, total) {
  return el('article', { class: 'slide theme-paper' },
    el('p', { class: 'lead' }, 'Welcome back,'),
    el('h2', { class: 'title' }, state.wrap.jobTitle),
    el('p', { class: 'quip' }, 'Here is your 2026, as nobody requested it. Please hold all questions until the end.'),
    footer(index, total),
  );
}

function statSlide(stat, theme, index, total) {
  return el('article', { class: `slide theme-${theme}` },
    el('p', { class: 'lead' }, stat.lead),
    bigNumber(stat),
    el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${stat.display} `), stat.label),
    el('p', { class: 'quip' }, stat.quip),
    stat.citation &&
      el('p', { class: 'citation' },
        el('a', { href: stat.citation.href, target: '_blank', rel: 'noopener' }, stat.citation.label),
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
    el('div', { class: 'sheet-cell' },
      el('p', { class: 'lead' }, stat.lead),
      bigNumber(stat),
      el('p', { class: 'label' }, el('span', { class: 'visually-hidden' }, `${stat.display} `), stat.label),
    ),
    el('aside', { class: 'sheet-note' }, el('span', { class: 'visually-hidden' }, 'Comment: '), stat.quip),
    footer(index, total),
  );
}

function phrasesSlide(theme, index, total) {
  return el('article', { class: `slide theme-${theme}` },
    el('h2', { class: 'title' }, 'Your top 5 phrases of 2026'),
    el('ol', { class: 'ranking' },
      state.wrap.topPhrases.map((p) =>
        el('li', {}, el('span', { class: 'phrase' }, `“${p.text}”`), el('span', { class: 'count' }, `${fmt(p.count)} times`)),
      ),
    ),
    footer(index, total),
  );
}

function personaSlide(theme, index, total) {
  const { persona } = state.wrap;
  return el('article', { class: `slide theme-${theme}` },
    el('p', { class: 'lead' }, 'Your 2026 work persona'),
    el('h2', { class: 'title title-xl' }, persona.name),
    el('p', { class: 'quip' }, persona.description),
    footer(index, total),
  );
}

function summarySlide(index, total) {
  const { wrap } = state;
  const status = el('p', { class: 'share-status', role: 'status' });
  // Two ways to the next wrap: fully random, or via the survey. On your own
  // tailored wrap the survey opens with your answers filled in.
  const surveyHref = !state.shared && wrap.profile ? `custom/#p=${wrap.profile}` : 'custom/';
  const nextActions = [
    el('button', { class: 'btn btn-outline', type: 'button', onclick: newRandomWrap }, NEXT_WRAP_LABELS.random),
    el('a', { class: 'btn btn-outline', href: surveyHref }, NEXT_WRAP_LABELS.tailored),
  ];
  return el('article', { class: 'slide theme-paper summary' },
    el('p', { class: 'summary-kicker' }, 'Corporate Wrapped 2026'),
    el('h2', { class: 'summary-title' }, wrap.jobTitle),
    el('p', { class: 'summary-persona' }, wrap.persona.name),
    el('ul', { class: 'summary-stats' },
      wrap.stats.slice(0, 3).map((s) => el('li', {}, el('strong', {}, s.display), ` ${s.short}`)),
    ),
    el('p', { class: 'summary-line' }, 'Top phrase: ', el('strong', {}, `“${wrap.topPhrases[0].text}”`)),
    el('p', { class: 'summary-line' },
      'Chance AI could do your job: ', el('strong', {}, `${wrap.replaceability.percent}%`), `. ${wrap.replaceability.quip}`,
    ),
    el('div', { class: 'summary-actions' },
      el('button', { class: 'btn btn-ink', type: 'button', onclick: () => shareWrap(status) }, 'Share my wrap'),
      nextActions,
    ),
    status,
    footer(index, total),
  );
}

function show(index, { focus = false } = {}) {
  const total = state.slides.length;
  state.index = Math.max(0, Math.min(index, total - 1));
  const slide = state.slides[state.index];
  const node = slide.render(state.index, total);
  ui.screen.replaceChildren(node);

  ui.prev.disabled = state.index === 0;
  ui.next.disabled = state.index === total - 1;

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
    text: `My Corporate Wrapped 2026: ${state.wrap.persona.name}. Yours is one click away.`,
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

// A fresh, fully random wrap: drops any survey answers.
function newRandomWrap() {
  state.answers = null;
  loadWrap({ fresh: true });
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
    showLobby();
    ui.join.focus();
  }
  ui.leaveDialog.returnValue = '';
});

// Tap the left third of the slide to go back, anywhere else to go forward.
ui.screen.addEventListener('click', (event) => {
  if (event.target.closest('a, button, input, .summary')) return;
  if (window.getSelection()?.toString()) return;
  const { left, width } = ui.screen.getBoundingClientRect();
  go(event.clientX - left < width / 3 ? -1 : 1);
});

document.addEventListener('keydown', (event) => {
  if (ui.call.hidden || ui.leaveDialog.open) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const onControl = event.target.closest?.('a, button, input, textarea, select');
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

loadWrap();
renderLobby();
