// The share link: `#w=<wrap code>`, plus optional
//   &p=<survey answers>   tailored wraps
//   &v=<content version>  which joke pool the wrap was made with (missing = 1, the first live pool)
//   &c=<colour>           the summary card's colour
// `?w=` and friends are read too, in case a chat app strips the fragment.

export const COLOURS = ['blue', 'yellow', 'red', 'green', 'pink', 'paper'];

export function readLink(hash, search) {
  const fromHash = new URLSearchParams(hash.replace(/^#/, ''));
  const fromQuery = new URLSearchParams(search);
  const get = (key) => fromHash.get(key) ?? fromQuery.get(key);
  const version = get('v');
  const colour = get('c');
  return {
    code: get('w'),
    profile: get('p'),
    version: version && /^[1-9]\d{0,2}$/.test(version) ? Number(version) : null,
    colour: COLOURS.includes(colour) ? colour : null,
  };
}

export function linkHash(code, profile, { version = null, colour = null } = {}) {
  let hash = `#w=${code}`;
  if (profile) hash += `&p=${profile}`;
  if (version) hash += `&v=${version}`;
  if (colour) hash += `&c=${colour}`;
  return hash;
}
