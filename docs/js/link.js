// The share link: `#w=<wrap code>` plus `&p=<survey answers>` for tailored wraps.
// `?w=` and `?p=` are read too, in case a chat app strips the fragment.

export function readLink(hash, search) {
  const fromHash = new URLSearchParams(hash.replace(/^#/, ''));
  const fromQuery = new URLSearchParams(search);
  return {
    code: fromHash.get('w') ?? fromQuery.get('w'),
    profile: fromHash.get('p') ?? fromQuery.get('p'),
  };
}

export function linkHash(code, profile) {
  return profile ? `#w=${code}&p=${profile}` : `#w=${code}`;
}
