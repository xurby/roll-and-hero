// Tests for the game rules in index.html's <script id="rh-logic"> block, plus checks on
// index.html itself. Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

// Load the rh-logic script the same way the page does, and take RHLogic from it
function loadLogic() {
  const m = /<script id="rh-logic">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(m, 'index.html has a <script id="rh-logic"> block');
  const context = vm.createContext({});
  vm.runInContext(m[1] + '\n;this.RHLogic = RHLogic;', context);
  return context.RHLogic;
}
const L = loadLogic();

// A repeatable "random" number source: returns the given numbers in turn
const seq = (...values) => { let i = 0; return () => values[i++ % values.length]; };
// A seeded pseudo-random source, for rolling many times
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
// JSON round trip: objects made inside the vm become plain objects here, so deepEqual works
const plain = v => JSON.parse(JSON.stringify(v));

test('every script in index.html parses', () => {
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
  let m, count = 0;
  while ((m = re.exec(html))) {
    if (/\bsrc=/.test(m[1])) continue;
    assert.doesNotThrow(() => new vm.Script(m[2], { filename: 'index.html script ' + count }));
    count++;
  }
  assert.ok(count >= 2, 'found the page scripts');
});

test('extractNumber: the space a video plays on', () => {
  assert.equal(L.extractNumber('42.mp4'), 42);
  assert.equal(L.extractNumber('Round 7 - 42.mp4'), 42); // the last number counts
  assert.equal(L.extractNumber('video-42.mp4.srt'), 42); // stacked extensions
  assert.equal(L.extractNumber('100.MP4'), 100);
  assert.equal(L.extractNumber('1.webm'), 1);
  assert.equal(L.extractNumber('0.mp4'), null); // only 1 to 100
  assert.equal(L.extractNumber('101.mp4'), null);
  assert.equal(L.extractNumber('intro.mp4'), null);
});

test('sorting settings are cleaned up', () => {
  assert.equal(L.normalizeDapfSort('bpm'), 'bpm');
  assert.equal(L.normalizeDapfSort('mix'), 'mix');
  assert.equal(L.normalizeDapfSort('anything else'), 'length');
  assert.equal(L.normalizeMixWeight('73.4'), 73);
  assert.equal(L.normalizeMixWeight(-5), 0);
  assert.equal(L.normalizeMixWeight(500), 100);
  assert.equal(L.normalizeMixWeight('not a number'), 50);
  assert.equal(L.mixLabel(50), '50 / 50');
  assert.equal(L.mixLabel(0), 'BPM only');
  assert.equal(L.mixLabel(100), 'Length only');
  assert.equal(L.mixLabel(70), 'Mostly length (70%)');
  assert.equal(L.mixLabel(20), 'Mostly BPM (80%)');
});

test('rankValues: 0 to 1, ties share the average rank', () => {
  const items = [{ v: 30 }, { v: 10 }, { v: 20 }, { v: 20 }];
  const r = L.rankValues(items, x => x.v);
  assert.equal(r.get(items[1]), 0); // smallest
  assert.equal(r.get(items[0]), 1); // largest
  assert.equal(r.get(items[2]), 0.5); // the two 20s share ranks 1 and 2 of 0..3
  assert.equal(r.get(items[3]), 0.5);
  const one = [{ v: 5 }];
  assert.equal(L.rankValues(one, x => x.v).get(one[0]), 0.5);
});

test('applyMixScores: length only, BPM only, and unknown BPM', () => {
  const short = { duration: 10, bpm: 160 }, mid = { duration: 20, bpm: null }, long = { duration: 30, bpm: 80 };
  const entries = [short, mid, long];
  L.applyMixScores(entries, 1); // length only
  assert.deepEqual(entries.map(e => e.mixScore), [0, 0.5, 1]);
  L.applyMixScores(entries, 0); // BPM only: no BPM counts as the middle
  assert.deepEqual(entries.map(e => e.mixScore), [1, 0.5, 0]);
  L.applyMixScores(entries, 0.5);
  assert.deepEqual(entries.map(e => e.mixScore), [0.5, 0.5, 0.5]);
});

test('parseSRT: cues in time order, Windows line ends, multi-line text', () => {
  const srt = '2\r\n00:00:05,500 --> 00:00:07,000\r\nSecond\r\n\r\n'
            + '1\r\n00:00:01.250 --> 00:00:03,000\r\nFirst line\r\nand more\r\n\r\n'
            + 'not a cue\r\n\r\n'
            + '3\r\n01:00:00,000 --> 01:00:01,000\r\n\r\n'; // no text: left out
  assert.deepEqual(plain(L.parseSRT(srt)), [
    { start: 1.25, end: 3, text: 'First line and more' },
    { start: 5.5, end: 7, text: 'Second' }
  ]);
  assert.equal(L.parseSRTTime('01:02:03,004'), 3723.004);
  assert.equal(L.parseSRTTime('garbage'), 0);
});

test('weightedPick follows the weights', () => {
  const a = { id: 'a', weight: 1 }, b = { id: 'b', weight: 3 }, c = { id: 'c' }; // c counts as 1
  // total 5: a covers 0-1, b 1-4, c 4-5
  assert.equal(L.weightedPick([a, b, c], () => 0.1).id, 'a');
  assert.equal(L.weightedPick([a, b, c], () => 0.5).id, 'b');
  assert.equal(L.weightedPick([a, b, c], () => 0.9).id, 'c');
});

test('dieFaces: cards and heroes', () => {
  const faces = o => plain(L.dieFaces(o));
  assert.deepEqual(faces({ mode: 'd6' }), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(faces({ mode: 'd6', royal: true }), [1, 2, 3, 4, 5, 6, 7]); // Royal: 7-sided die
  assert.deepEqual(faces({ mode: 'd6', carves: 2, goldPendant: true, royal: true }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(faces({ mode: 'gamblersDice' }), [1, 2, 3, 10]);
  assert.deepEqual(faces({ mode: 'gamblersDice', carves: 1 }), [1, 2, 3, 10, 11]);
  assert.deepEqual(faces({ mode: 'nineSided' }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(L.dieFaces({ mode: 'randomDice' }), null); // any number 1-100
  // a one-round die is exactly its faces: nothing added, even for Royal
  assert.deepEqual(faces({ mode: 'd6', oneRollDie: 'threeSided', royal: true, carves: 3 }), [1, 2, 3]);
  assert.deepEqual(faces({ mode: 'randomDice', oneRollDie: 'singleSided' }), [1]);
  assert.deepEqual(faces({ mode: 'd6', oneRollDie: 'zeroDie' }), [0]);
});

test('rollDie: a normal die lands only on its faces, each about equally', () => {
  const rng = seeded(42), faces = [1, 2, 3, 4, 5, 6, 7], counts = {};
  for (let i = 0; i < 70000; i++) { const v = L.rollDie(faces, { mode: 'd6' }, rng); counts[v] = (counts[v] || 0) + 1; }
  assert.deepEqual(Object.keys(counts).map(Number).sort((a, b) => a - b), faces);
  for (const f of faces) assert.ok(Math.abs(counts[f] - 10000) < 600, 'face ' + f + ' came up ' + counts[f] + ' times');
});

test('rollDie: special dice and heroes', () => {
  assert.equal(L.rollDie([4], { mode: 'd6' }, () => 0.5), 4); // one face
  assert.equal(L.rollDie(null, { mode: 'randomDice' }, () => 0), 1); // Random Dice: 1-100
  assert.equal(L.rollDie(null, { mode: 'randomDice' }, () => 0.999), 100);
  // Gambler's Dice: 1, 2, 3 weigh 3 each, 10 weighs 1 (total 10)
  const g = { mode: 'gamblersDice' }, gf = [1, 2, 3, 10];
  assert.equal(L.rollDie(gf, g, () => 0.05), 1);
  assert.equal(L.rollDie(gf, g, () => 0.65), 3);
  assert.equal(L.rollDie(gf, g, () => 0.95), 10);
  // 9 Sided Dice: the zero chance first, then the other faces
  const n = { mode: 'nineSided', zeroChance: 0.25 }, nf = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  assert.equal(L.rollDie(nf, n, seq(0.1)), 0);
  assert.equal(L.rollDie(nf, n, seq(0.9, 0)), 1);
  // Golden hero: a 6 counts twice (pool 1-6 plus another 6)
  const d6 = [1, 2, 3, 4, 5, 6];
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: true }, () => 0.99), 6);
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: false }, () => 0.99), 6);
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: true }, () => 6 / 7 - 0.001), 6); // the 6th of 7
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: false }, () => 6 / 7 - 0.001), 6);
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: true }, () => 5 / 7 - 0.001), 5);
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: false }, () => 5 / 7 - 0.001), 5);
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: true }, () => 4.5 / 7), 5); // 4/7..5/7 is 5 in the pool of 7
  assert.equal(L.rollDie(d6, { mode: 'd6', gold: false }, () => 4.5 / 7), 4); // ..but 4 on a plain d6
});

test('rollDie: the Golden hero rolls 6 twice as often', () => {
  const rng = seeded(7), d6 = [1, 2, 3, 4, 5, 6];
  let sixes = 0;
  for (let i = 0; i < 70000; i++) if (L.rollDie(d6, { mode: 'd6', gold: true }, rng) === 6) sixes++;
  assert.ok(Math.abs(sixes - 20000) < 700, 'expected about 2/7 sixes, got ' + sixes);
});

test('save backup: made and read back', () => {
  const values = { 'hero-unlocks': '{"royal":true}', records: '{"runRolls":40}', 'not-a-game-key': 'x', 'dev-mode': 5 };
  const backup = L.makeBackup(values, new Date('2026-12-11T10:00:00Z'));
  assert.equal(backup.kind, 'save-backup');
  assert.equal(backup.created, '2026-12-11T10:00:00.000Z');
  assert.deepEqual(plain(backup.settings), { 'hero-unlocks': '{"royal":true}', records: '{"runRolls":40}' }); // only game keys, only text
  const got = L.readBackup(JSON.stringify(backup));
  assert.deepEqual(plain(got.settings), plain(backup.settings));
  assert.equal(got.created.toISOString(), '2026-12-11T10:00:00.000Z');
});

test('save backup: wrong files get a clear message', () => {
  assert.throws(() => L.readBackup('not json'), /doesn't look like a Roll & Hero save backup/);
  assert.throws(() => L.readBackup('[1,2]'), /doesn't look like a Roll & Hero save backup/);
  assert.throws(() => L.readBackup('{"kind":"menu","presets":{}}'), /menu presets/);
  assert.throws(() => L.readBackup('{"kind":"game","presets":{}}'), /game presets/);
  assert.throws(() => L.readBackup('{"kind":"save-backup","version":2,"settings":{"records":"{}"}}'), /newer version/);
  assert.throws(() => L.readBackup('{"kind":"save-backup","version":1,"settings":{"other":"x"}}'), /empty/);
  // a missing or broken date is fine
  assert.equal(L.readBackup('{"kind":"save-backup","settings":{"records":"{}"}}').created, null);
});

test('save backup covers every setting the game saves', () => {
  const saved = new Set();
  for (const m of html.matchAll(/saveSetting\('([^']+)'/g)) saved.add(m[1]);
  assert.ok(saved.size > 50, 'found the saved settings');
  const keys = new Set(L.BACKUP_KEYS);
  const missing = [...saved].filter(k => !keys.has(k));
  assert.deepEqual(missing, [], 'add these to BACKUP_KEYS in the rh-logic script');
  const unused = [...keys].filter(k => !saved.has(k));
  assert.deepEqual(unused, [], 'these BACKUP_KEYS are never saved by the game');
  assert.equal(keys.size, L.BACKUP_KEYS.length, 'no key listed twice');
});
