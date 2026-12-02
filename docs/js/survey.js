// The /custom/ survey: turns the answers into a profile code and joins the call
// with a fresh wrap tailored to them. Nothing is sent anywhere; the answers
// only live in the link.

import { encodeProfile, decodeProfile } from './profile.js';
import { newSeed, toCode } from './rng.js';
import { rememberOwn } from './session.js';
import { linkHash, readLink } from './link.js';

const form = document.getElementById('survey');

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
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const answers = {
    workplace: data.get('workplace'),
    meetings: data.get('meetings'),
    manager: data.get('manager') === 'yes',
    ai: data.get('ai'),
    job: data.getAll('job'),
  };
  const code = toCode(newSeed());
  rememberOwn(code);
  location.assign(new URL(`../${linkHash(code, encodeProfile(answers))}`, location.href));
});
