// Reads shortcuts/*.json and writes shortcuts.json. Run with --check to verify without writing.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const CATEGORIES = ['Daily', 'Home', 'Travel', 'Work', 'Health', 'Money', 'Photos', 'Accessibility', 'Fun'];
const DEVICES = ['iPhone', 'iPad', 'Apple Watch', 'Mac'];
const FIELDS = ['name', 'category', 'description', 'devices', 'steps', 'tip', 'icloud', 'tested', 'author'];
const errors = [], list = [], names = new Set();
const str = (v, max) => typeof v === 'string' && v.trim() && v.length <= max;

for (const file of readdirSync(new URL('shortcuts/', root)).sort()) {
  const bad = (m) => errors.push(`shortcuts/${file}: ${m}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.json$/.test(file)) { bad('use lowercase words joined by hyphens, ending in .json'); continue; }
  let s; try { s = JSON.parse(readFileSync(new URL(`shortcuts/${file}`, root), 'utf8')); } catch (e) { bad(`not valid JSON (${e.message})`); continue; }
  if (!s || typeof s !== 'object' || Array.isArray(s)) { bad('must be a JSON object'); continue; }
  for (const k of Object.keys(s)) if (!FIELDS.includes(k)) bad(`unknown field "${k}"`);
  if (!str(s.name, 40)) bad('name is required, up to 40 characters');
  if (!str(s.description, 110)) bad('description is required, up to 110 characters');
  if (!CATEGORIES.includes(s.category)) bad(`category must be one of ${CATEGORIES.join(', ')}`);
  if (!Array.isArray(s.devices) || !s.devices.length || s.devices.some((d) => !DEVICES.includes(d))) bad(`devices must list any of ${DEVICES.join(', ')}`);
  if (!Array.isArray(s.steps) || !s.steps.length || s.steps.some((x) => !str(x?.action, 60) || (x.detail !== undefined && !str(x.detail, 240)))) bad('steps needs at least one {"action", "detail"}');
  if (s.icloud !== undefined && !/^https:\/\/www\.icloud\.com\/shortcuts\/[0-9a-f]{32}$/i.test(s.icloud)) bad('icloud must look like https://www.icloud.com/shortcuts/ followed by 32 characters');
  for (const [k, max] of [['tip', 240], ['tested', 40], ['author', 40]]) if (s[k] !== undefined && !str(s[k], max)) bad(`${k} must be text, up to ${max} characters`);
  const key = String(s.name).toLowerCase(); if (names.has(key)) bad(`the name "${s.name}" is already used`); names.add(key);
  list.push({ id: file.slice(0, -5), ...s });
}
list.sort((a, b) => String(a.name).localeCompare(String(b.name), 'en'));
const out = JSON.stringify({ categories: CATEGORIES, devices: DEVICES, shortcuts: list }, null, 1) + '\n';
const target = new URL('shortcuts.json', root);
if (!errors.length && process.argv.includes('--check')) {
  let now = ''; try { now = readFileSync(target, 'utf8'); } catch {}
  if (now !== out) errors.push('shortcuts.json is out of date. Run "npm run build" and commit the result.');
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (!process.argv.includes('--check')) writeFileSync(target, out);
console.log(`${list.length} shortcuts OK`);
