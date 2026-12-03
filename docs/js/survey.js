// The /custom/ survey: turns the answers into a profile code and joins the call
// with a fresh wrap tailored to them. Nothing is sent anywhere; the answers
// only live in the link.

import { encodeProfile, decodeProfile } from './profile.js';
import { newSeed, toCode } from './rng.js';
import { rememberOwn } from './session.js';
import { linkHash, readLink } from './link.js';
import { CONTENT_VERSION } from './content/index.js';

const form = document.getElementById('survey');

// "Back to the call" returns to the wrap you came from (yours or a colleague's)
// rather than starting a new one, when you came from this site.
document.getElementById('survey-back').addEventListener('click', (event) => {
  let fromHere = false;
  try {
    fromHere = new URL(document.referrer).origin === location.origin;
  } catch {
    // No referrer: the plain link starts a fresh wrap.
  }
  if (fromHere && history.length > 1) {
    event.preventDefault();
    history.back();
  }
});
const homeQuestion = document.getElementById('q-home');
const MISSING = 'Mandatory, unfortunately.';

// "Who else attends your calls from home?" only applies to hybrid and remote work.
function updateHomeQuestion() {
  const workplace = new FormData(form).get('workplace');
  const show = workplace === 'hybrid' || workplace === 'remote';
  homeQuestion.hidden = !show;
  homeQuestion.querySelectorAll('input').forEach((input) => {
    input.disabled = !show;
  });
  if (!show) clearMissing(homeQuestion);
}

function clearMissing(fieldset) {
  fieldset.classList.remove('is-missing');
  fieldset.querySelector('.question-error').textContent = '';
  fieldset.querySelectorAll('input').forEach((input) => input.removeAttribute('aria-invalid'));
}

// Marks every unanswered question inline and moves to the first one.
function validate() {
  const missing = [...form.querySelectorAll('fieldset[data-required]')].filter(
    (fieldset) => !fieldset.hidden && !fieldset.querySelector('input:checked'),
  );
  for (const fieldset of missing) {
    fieldset.classList.add('is-missing');
    fieldset.querySelector('.question-error').textContent = MISSING;
    fieldset.querySelectorAll('input').forEach((input) => input.setAttribute('aria-invalid', 'true'));
  }
  if (missing.length) {
    missing[0].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    missing[0].querySelector('input')?.focus({ preventScroll: true });
  }
  return missing.length === 0;
}

form.addEventListener('change', (event) => {
  const fieldset = event.target.closest('fieldset');
  if (fieldset?.matches('[data-required]')) clearMissing(fieldset);
  if (event.target.name === 'workplace') updateHomeQuestion();
});

// Coming back from your own tailored wrap (`custom/#p=…`): fill in your previous answers.
const previous = decodeProfile(readLink(location.hash, location.search).profile);
if (previous) {
  const tick = (name, value) => {
    const input = form.querySelector(`input[name="${name}"][value="${value}"]`);
    if (input) input.checked = true;
  };
  tick('workplace', previous.workplace);
  tick('meetings', previous.meetings);
  tick('manager', previous.manager ? 'yes' : 'no');
  tick('ai', previous.ai);
  previous.job.forEach((item) => tick('job', item));
  for (const name of ['inbox', 'home', 'team', 'tenure']) if (previous[name]) tick(name, previous[name]);
}
updateHomeQuestion();
// Going Back to the survey restores the answers after this script ran: re-check what to show.
window.addEventListener('pageshow', updateHomeQuestion);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateHomeQuestion(); // in case the visible state and the answers ever disagree
  if (!validate()) return;
  const data = new FormData(form);
  const asksAboutHome = data.get('workplace') === 'hybrid' || data.get('workplace') === 'remote';
  const answers = {
    workplace: data.get('workplace'),
    meetings: data.get('meetings'),
    manager: data.get('manager') === 'yes',
    ai: data.get('ai'),
    job: data.getAll('job'),
    inbox: data.get('inbox'),
    home: asksAboutHome ? data.get('home') : null,
    team: data.get('team'),
    tenure: data.get('tenure'),
  };
  const code = toCode(newSeed());
  rememberOwn(code);
  location.assign(new URL(`../${linkHash(code, encodeProfile(answers), { version: CONTENT_VERSION })}`, location.href));
});
