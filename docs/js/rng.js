// Seeded randomness.
//
// A wrap is identified by one 32-bit seed. Every random decision derives its
// own stream from hash(seed, key), so adding a joke to the pool doesn't
// reshuffle the wraps behind links people have already shared.

export const MAX_SEED = 0xffffffff;

// 32-bit string hash mixed with the seed (cyrb53-style mixing).
export function hash(seed, key) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 ^ h2) >>> 0;
}

export function mulberry32(a) {
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A small toolkit bound to one named stream of a seed.
export function stream(seed, key) {
  const next = mulberry32(hash(seed, key));
  const int = (min, max) => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    float: (min, max) => min + next() * (max - min),
    pick: (items) => items[Math.floor(next() * items.length)],
  };
}

// Weighted random ranking key (Efraimidis–Spirakis). Higher sorts first.
// Each item's key depends only on the seed and the item's own key, so items
// added later never change the keys of existing ones.
export function rankKey(seed, key, weight = 1) {
  const u = (hash(seed, key) + 1) / (MAX_SEED + 2);
  return Math.pow(u, 1 / weight);
}

const defaultId = (item) =>
  typeof item === 'string' ? item : item.id ?? item.name ?? item.label ?? JSON.stringify(item);

// The top `count` items of `items`, ranked by rankKey under namespace `ns`.
export function rankPick(seed, ns, items, count, idOf = defaultId, weightOf = () => 1) {
  return items
    .map((item) => ({ item, k: rankKey(seed, `${ns}:${idOf(item)}`, weightOf(item)) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, count)
    .map(({ item }) => item);
}

export function newSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

export function toCode(seed) {
  return seed.toString(36);
}

// Returns the seed for a wrap code, or null if the code isn't valid.
export function parseCode(code) {
  if (typeof code !== 'string' || !/^[0-9a-z]{1,7}$/i.test(code)) return null;
  const seed = parseInt(code, 36);
  return Number.isSafeInteger(seed) && seed <= MAX_SEED ? seed : null;
}
