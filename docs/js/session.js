// Wrap codes generated in this tab, so a reload doesn't pretend your own wrap was shared.

const OWN_CODES_KEY = 'corporate-wrapped:own';

export function ownCodes() {
  try {
    return JSON.parse(sessionStorage.getItem(OWN_CODES_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function rememberOwn(code) {
  try {
    sessionStorage.setItem(OWN_CODES_KEY, JSON.stringify([...ownCodes(), code].slice(-50)));
  } catch {
    // Private mode without storage: worst case the lobby says "their" instead of "my".
  }
}
