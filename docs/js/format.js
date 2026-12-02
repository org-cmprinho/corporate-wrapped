// Text formatting. Always en-US, never the viewer's locale, so the person who
// shares a wrap and the person who opens it see exactly the same text.

const INT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const ONE_DECIMAL = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const fmt = (n) => INT.format(Math.round(n));
export const fmt1 = (n) => ONE_DECIMAL.format(Math.round(n * 10) / 10);
export const plural = (n, one, many) => (n === 1 ? one : many);
export const count = (n, one, many) => `${fmt(n)} ${plural(n, one, many)}`;

// Straight quotes to typographic ones, so content can be typed with plain ' quotes:
// "'no'" → "‘no’", "you're" → "you’re".
export const smartQuotes = (text) => text.replace(/(^|[\s(“—])'/g, '$1‘').replace(/'/g, '’');

// Fills placeholders in a template:
//   {name}          the value (numbers are formatted, strings used as-is)
//   {name:one|many} the number plus the right word, e.g. {x:time|times} → "1 time"
// Unknown names are left untouched so the tests can catch typos.
export function fill(template, vars) {
  return template.replace(/\{(\w+)(?::([^|{}]*)\|([^{}]*))?\}/g, (match, key, one, many) => {
    if (!(key in vars)) return match;
    const value = vars[key];
    const text = typeof value === 'number' ? fmt(value) : String(value);
    return one === undefined ? text : `${text} ${plural(value, one, many)}`;
  });
}
