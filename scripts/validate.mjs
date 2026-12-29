// Check cities.json against cities.schema.json and the rules between entries.
// Usage: node scripts/validate.mjs [file]
import { readFileSync } from 'node:fs';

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

export function validate(data) {
  const errors = [];
  const err = (m) => errors.push(m);
  check(schema, data, 'root', err);
  if (errors.length) return errors;

  const byKey = new Map();
  for (const c of data.cities) {
    if (byKey.has(c.key)) err(`${c.key}: key is used more than once`);
    byKey.set(c.key, c);
  }

  for (const c of data.cities) {
    if (c.status === 'live' && !c.url) err(`${c.key}: a live project needs a url`);
    if (!c.travel) continue;
    if (c.status !== 'live') err(`${c.key}: only a live project can have travel`);
    for (const a of c.travel.arrivals) {
      const at = `${c.key} / ${a.name}`;
      if (a.kind === 'station' && !a.trains) err(`${at}: a station needs trains (use [] if there are none)`);
      if (a.kind !== 'station' && a.trains) err(`${at}: only a station can have trains`);
      for (const to of a.trains ?? []) {
        if (to === c.key) err(`${at}: train goes to its own project`);
        else if (!byKey.has(to)) err(`${at}: train goes to unknown key ${to}`);
        else if (!byKey.get(to).travel) err(`${at}: train goes to ${to}, which has not opted in to travel`);
      }
      if (c.travel.reads_at) {
        const m = AT.exec(a.link);
        if (!m) err(`${at}: link must end in #at=latitude,longitude,heading`);
        else if (+m[1] !== a.lat || +m[2] !== a.lon || +(m[3] ?? 0) !== a.heading) err(`${at}: link does not match lat, lon and heading`);
      }
    }
  }
  return errors;
}

export function load(path = new URL('../cities.json', import.meta.url)) {
  const data = read(path);
  const errors = validate(data);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  return data.cities;
}

if (process.argv[1]?.endsWith('validate.mjs')) {
  console.log(`${load(process.argv[2]).length} projects are valid.`);
}
