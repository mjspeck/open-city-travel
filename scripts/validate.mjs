// Check the files in cities/ against cities.schema.json and a few extra rules.
// Usage: node scripts/validate.mjs
import { readdirSync, readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const schema = read(new URL('../cities.schema.json', import.meta.url));

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

// Only the JSON Schema keywords used in cities.schema.json.
const rules = {
  $schema() {}, title() {}, description() {}, $defs() {},
  $ref: (ref, v, at, err) => check(schema.$defs[ref.replace('#/$defs/', '')], v, at, err),
  type: (t, v, at, err) => typeOf(v) === t || err(`${at}: must be ${t}`),
  enum: (list, v, at, err) => list.includes(v) || err(`${at}: must be one of ${list.join(', ')}`),
  pattern: (p, v, at, err) => typeof v !== 'string' || new RegExp(p).test(v) || err(`${at}: "${v}" does not match ${p}`),
  maxLength: (n, v, at, err) => typeof v !== 'string' || [...v].length <= n || err(`${at}: longer than ${n} characters`),
  minimum: (n, v, at, err) => typeof v !== 'number' || v >= n || err(`${at}: must be at least ${n}`),
  maximum: (n, v, at, err) => typeof v !== 'number' || v <= n || err(`${at}: must be at most ${n}`),
  exclusiveMaximum: (n, v, at, err) => typeof v !== 'number' || v < n || err(`${at}: must be less than ${n}`),
  minItems: (n, v, at, err) => !Array.isArray(v) || v.length >= n || err(`${at}: needs at least ${n} item`),
  uniqueItems: (on, v, at, err) => !on || !Array.isArray(v) || new Set(v).size === v.length || err(`${at}: has duplicates`),
  items: (s, v, at, err) => Array.isArray(v) && v.forEach((x, i) => check(s, x, `${at}[${i}]`, err)),
  required: (keys, v, at, err) => typeOf(v) === 'object' && keys.forEach((k) => Object.hasOwn(v, k) || err(`${at}: missing ${k}`)),
  properties: (props, v, at, err) => {
    if (typeOf(v) !== 'object') return;
    for (const [k, s] of Object.entries(props)) if (Object.hasOwn(v, k)) check(s, v[k], `${at}.${k}`, err);
  },
  additionalProperties: (ok, v, at, err, s) => {
    if (ok || typeOf(v) !== 'object') return;
    for (const k of Object.keys(v)) if (!Object.hasOwn(s.properties, k)) err(`${at}: unknown field ${k}`);
  },
};

function check(s, v, at, err) {
  if (!s) throw new Error(`${at}: broken $ref in schema`);
  for (const [k, arg] of Object.entries(s)) {
    if (!Object.hasOwn(rules, k)) throw new Error(`Schema keyword ${k} is not supported`);
    rules[k](arg, v, at, err, s);
  }
}

const AT = /#at=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?))?$/;

export const VERSION = 1;

export function validate(file, c) {
  const errors = [];
  const err = (m) => errors.push(m);
  const at = `cities/${file}`;
  check(schema.$defs.city, c, at, err);
  if (errors.length) return errors;

  if (file !== `${c.key}.json`) err(`${at}: file name must be ${c.key}.json`);
  for (const a of c.arrivals) {
    const spot = `${at} / ${a.name}`;
    if (a.kind === 'station' && !a.trains) err(`${spot}: a station needs trains (use [] if there are none)`);
    if (a.kind !== 'station' && a.trains) err(`${spot}: only a station can have trains`);
    if (a.trains?.includes(c.key)) err(`${spot}: train goes to its own city`);
    if (c.reads_at) {
      const m = AT.exec(a.link);
      if (!m) err(`${spot}: link must end in #at=latitude,longitude,heading`);
      else if (+m[1] !== a.lat || +m[2] !== a.lon || +(m[3] ?? 0) !== a.heading) err(`${spot}: link does not match lat, lon and heading`);
    }
  }
  return errors;
}

export function load() {
  const dir = new URL('../cities/', import.meta.url);
  const cities = [];
  const errors = [];
  for (const file of readdirSync(dir).filter((f) => !f.startsWith('.')).sort()) {
    try {
      const c = read(new URL(encodeURIComponent(file), dir));
      errors.push(...validate(file, c));
      cities.push(c);
    } catch (e) {
      errors.push(`cities/${file}: ${e.message}`);
    }
  }
  if (!errors.length) check(schema, { version: VERSION, cities }, 'cities.json', (m) => errors.push(m));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  return cities;
}

if (process.argv[1]?.endsWith('validate.mjs')) {
  console.log(`Valid city files: ${load().length}`);
}
