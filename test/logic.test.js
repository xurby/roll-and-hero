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
  assert.equal(L.normalizeBpmSample(30), 30);
  assert.equal(L.normalizeBpmSample('120'), 120);
  assert.equal(L.normalizeBpmSample(0), 0); // the whole video
  assert.equal(L.normalizeBpmSample(undefined), 300); // 5 min by default
  assert.equal(L.normalizeBpmSample(null), 300);
  assert.equal(L.normalizeBpmSample(45), 300);
  assert.equal(L.normalizeBpmSample(60), 60);
  // saved folders: 1 min without the "picked" mark was the old default and follows the new one
  assert.equal(L.bpmSampleFromSaved({}), null);
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 60 })), JSON.stringify({ sample: 300, set: false }));
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 60, bpmSampleSet: true })), JSON.stringify({ sample: 60, set: true }));
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 15 })), JSON.stringify({ sample: 15, set: true }));
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 0 })), JSON.stringify({ sample: 0, set: true }));
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 300, bpmSampleSet: false })), JSON.stringify({ sample: 300, set: false }));
  assert.equal(JSON.stringify(L.bpmSampleFromSaved({ bpmSample: 15, bpmSampleSet: false })), JSON.stringify({ sample: 300, set: false })); // not picked: the default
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

test('favoriteWeighted: hearted videos more or less likely', () => {
  const fav = c => c.fav;
  const a = { id: 'a', fav: true }, b = { id: 'b', weight: 2 }, c = { id: 'c', fav: true, weight: 3 };
  const ids = list => list.map(x => x.id + ':' + (x.weight || 1)).join(' ');
  assert.equal(ids(L.favoriteWeighted([a, b, c], fav, 1)), 'a:1 b:2 c:3');   // Normal: unchanged
  assert.equal(ids(L.favoriteWeighted([a, b, c], fav, 5)), 'a:5 b:2 c:15');  // folder weights kept, times 5
  assert.equal(ids(L.favoriteWeighted([a, b, c], fav, 0.5)), 'a:0.5 b:2 c:1.5');
  assert.equal(ids(L.favoriteWeighted([a, b, c], fav, 0)), 'b:2');           // Never: left out
  assert.equal(ids(L.favoriteWeighted([a, c], fav, 0)), 'a:1 c:3');          // ...unless there's nothing else
  assert.equal(a.weight, undefined); // the space's list isn't changed
  // 10x: with one favorite among 4 videos, it's picked 10 times in 13
  const four = [{ id: 'f', fav: true }, { id: 'x' }, { id: 'y' }, { id: 'z' }];
  assert.equal(L.weightedPick(L.favoriteWeighted(four, fav, 10), () => 9.9 / 13).id, 'f');
  assert.equal(L.weightedPick(L.favoriteWeighted(four, fav, 10), () => 10.1 / 13).id, 'x');
  assert.equal(L.FAV_STEPS.length, 8);
  assert.deepEqual(plain(L.FAV_STEPS.map((m, i) => L.favStepLabel(i))), ['Never', '¼ as likely', '½ as likely', 'Normal', '2× as likely', '3× as likely', '5× as likely', '10× as likely']);
});

test('map placement: wells and ladders are spread out', () => {
  const CP = new Set([1, 25, 50, 75, 100]);
  const wellPool = []; for (let n = 11; n <= 99; n++) if (!CP.has(n)) wellPool.push(n);
  for (let seed = 1; seed <= 400; seed++) {
    const rng = seeded(seed);
    // 5 wells: at least 8 spaces apart and never touching on the board
    const wells = plain(L.spreadWells(wellPool, 5, rng));
    assert.equal(wells.length, 5);
    for (let i = 0; i < wells.length; i++) for (let j = i + 1; j < wells.length; j++) {
      assert.ok(Math.abs(wells[i] - wells[j]) >= 8, 'wells ' + wells + ' too close (seed ' + seed + ')');
      const [ra, ca] = L.boardRowCol(wells[i]), [rb, cb] = L.boardRowCol(wells[j]);
      assert.ok(!(Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1), 'wells ' + wells + ' touch (seed ' + seed + ')');
    }
    // 5 ladders: bottoms 8+ apart, never side by side, never on a checkpoint
    const ladders = plain(L.spreadLadders(5, n => CP.has(n), rng));
    assert.equal(ladders.length, 5);
    for (const l of ladders) [l.bottom, l.top, l.mid].forEach(n => assert.ok(n === null || !CP.has(n)));
    for (let i = 0; i < ladders.length; i++) for (let j = i + 1; j < ladders.length; j++) {
      assert.ok(!L.laddersClash(ladders[i], ladders[j], 8), 'ladders too close (seed ' + seed + '): ' + JSON.stringify([ladders[i], ladders[j]]));
    }
  }
  // a crowded board loosens the rule instead of placing fewer
  assert.equal(L.spreadWells(wellPool, 20, seeded(7)).length, 20);
  assert.equal(L.spreadLadders(10, n => CP.has(n), seeded(7)).length, 10);
  // the rules themselves
  assert.equal(L.wellsClash(20, 21, 2), true);  // 21 sits right above 20
  assert.equal(L.wellsClash(12, 40, 8), false);
});

test('dieFaces: cards and heroes', () => {
  const faces = o => plain(L.dieFaces(o));
  assert.deepEqual(faces({ mode: 'd6' }), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(faces({ mode: 'd6', royal: true }), [1, 2, 3, 4, 5, 6, 7]); // Royal: 7-sided die
  assert.deepEqual(faces({ mode: 'd6', carves: 2, goldPendant: true, royal: true }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(faces({ mode: 'gamblersDice' }), [1, 2, 3, 10]);
  assert.deepEqual(faces({ mode: 'gamblersDice', carves: 1 }), [1, 2, 3, 10, 11]);
  assert.deepEqual(faces({ mode: 'nineSided' }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(faces({ mode: 'heavyDice' }), [2, 3, 4, 5]); // Heavy Die: never a 1, never above 5
  assert.deepEqual(faces({ mode: 'heavyDice', carves: 1 }), [2, 3, 4, 5, 6]);
  assert.equal(L.dieFaces({ mode: 'randomDice' }), null); // any number 1-100
  // a one-round die is exactly its faces: nothing added, even for Royal
  assert.deepEqual(faces({ mode: 'd6', oneRollDie: 'threeSided', royal: true, carves: 3 }), [1, 2, 3]);
  assert.deepEqual(faces({ mode: 'randomDice', oneRollDie: 'threeSided' }), [1, 2, 3]); // a one-round die beats Random Die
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
  assert.equal(L.rollDie(null, { mode: 'randomDice' }, () => 0), 1); // Random Die: 1-100
  assert.equal(L.rollDie(null, { mode: 'randomDice' }, () => 0.999), 100);
  // Gambler's Die: 1, 2, 3 weigh 3 each, 10 weighs 1 (total 10)
  const g = { mode: 'gamblersDice' }, gf = [1, 2, 3, 10];
  assert.equal(L.rollDie(gf, g, () => 0.05), 1);
  assert.equal(L.rollDie(gf, g, () => 0.65), 3);
  assert.equal(L.rollDie(gf, g, () => 0.95), 10);
  // 0-9 Die: the zero chance first, then the other faces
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

test('video errors: the kind of problem', () => {
  assert.equal(L.mediaErrorKind(4, false), 'missing'); // can't read the file at all
  assert.equal(L.mediaErrorKind(3, true), 'damaged');
  assert.equal(L.mediaErrorKind(4, true), 'format');
  assert.equal(L.mediaErrorKind(2, true), 'unreadable');
  assert.equal(L.mediaErrorKind(0, true), 'unreadable');
});

test('video errors: messages name the file and say what to do', () => {
  const f = L.videoProblemText('format', '42.mp4');
  assert.match(f.title, /^42\.mp4 is in a format/);
  assert.match(f.help, /H\.265 \(HEVC\)/); // an .mp4 that can't play: likely the codec
  assert.match(f.help, /Convert it to MP4/);
  assert.doesNotMatch(L.videoProblemText('format', 'clip.webm').help, /HEVC/);
  assert.match(L.videoProblemText('missing', '7.mp4').title, /Couldn't find 7\.mp4/);
  assert.match(L.videoProblemText('damaged', '7.mp4').help, /copy it again/);
  assert.match(L.videoProblemText('slow', '7.mp4').title, /taking a long time/);
  assert.match(L.videoProblemText('unreadable', '7.mp4').title, /Couldn't read 7\.mp4/);
  assert.match(L.videoProblemText('missing', '').title, /This video/);
  for (const k of ['missing', 'damaged', 'format', 'slow', 'unreadable']) assert.ok(L.videoProblemShort(k).length > 3);
});

test('video check: finds what the game would quietly leave out', () => {
  const problems = L.checkVideos({
    folders: [
      { name: 'Rounds', numbered: true, files: [
        { name: '1.mp4', size: 10 }, { name: '2.mkv', size: 10 }, { name: '3.mp4', size: 0 },
        { name: 'intro.mp4', size: 10 }, { name: 'notes.txt', size: 5 }, { name: '4.AVI', size: 10 } ] },
      { name: 'Empty', numbered: false, files: [{ name: 'cover.jpg', size: 5 }] },
      { name: 'Unnumbered', numbered: false, files: [{ name: 'song.mp4', size: 10 }] }
    ],
    failed: [{ name: '9.mp4', folder: 'Rounds', kind: 'format' }],
    spacesWithout: [5, 6]
  });
  const byId = Object.fromEntries(problems.map(p => [p.id, plain(p)]));
  assert.deepEqual(plain(problems.map(p => p.id)), ['failed', 'other', 'empty', 'novideos', 'nonumber', 'spaces']);
  assert.deepEqual(byId.failed.items, ["9.mp4 (Rounds): a format the game can't play"]);
  assert.equal(byId.other.title, '2 videos are in a format the game skips (.mkv, .avi)');
  assert.deepEqual(byId.empty.items, ['3.mp4 (Rounds)']);
  assert.deepEqual(byId.novideos.items, ['Empty']);
  assert.deepEqual(byId.nonumber.items, ['intro.mp4 (Rounds)']); // only in numbered folders
  assert.equal(byId.spaces.serious, false); // spaces without a video aren't a "problem" notice
  assert.equal(byId.spaces.title, '2 spaces have no video');
  assert.equal(byId.novideos.title, '1 folder has no videos');
});

test('video check: nothing to report', () => {
  assert.deepEqual(plain(L.checkVideos({ folders: [{ name: 'A', numbered: true, files: [{ name: '1.mp4', size: 9 }] }], failed: [], spacesWithout: [] })), []);
});

test('MP4 files: whole or cut off', () => {
  const ok = [{ type: 'ftyp', size: 32 }, { type: 'moov', size: 1000 }, { type: 'mdat', size: 5000 }];
  assert.deepEqual(plain(L.walkMp4(ok, 6032)), { complete: true, moov: 1 });
  assert.equal(L.walkMp4([{ type: 'ftyp', size: 32 }, { type: 'mdat', size: 5000 }, { type: 'moov', size: 1000 }], 6032).complete, true); // index at the end
  assert.equal(L.walkMp4([{ type: 'ftyp', size: 32 }, { type: 'mdat', size: 5000 }], 3000).complete, false); // cut off inside the video data
  assert.equal(L.walkMp4([{ type: 'ftyp', size: 32 }, { type: 'mdat', size: 5000 }], 5032).complete, false); // no index ('moov') at all
  assert.equal(L.walkMp4([{ type: '\u0000\u0001ab', size: 99 }], 99).complete, false); // not an MP4 box
  assert.equal(L.walkMp4([{ type: 'ftyp', size: 32 }, { type: 'moov', size: 0 }], 900).complete, true); // last box runs to the end
});

test('MP4 files: the video codec', () => {
  const box = codec => { // a sample description: 'stsd', version/flags, entry count, entry size, codec
    const b = new Uint8Array(60); const put = (at, t) => [...t].forEach((c, i) => { b[at + i] = c.charCodeAt(0); });
    put(10, 'stsd'); b[21] = 1; put(30, codec); return b;
  };
  assert.equal(L.videoCodecIn(box('hvc1')), 'H.265 (HEVC)');
  assert.equal(L.videoCodecIn(box('avc1')), 'H.264');
  assert.equal(L.videoCodecIn(box('apcn')), 'ProRes');
  assert.equal(L.videoCodecIn(new Uint8Array(40)), null);
  // the messages use it
  assert.match(L.videoProblemText('format', 'a.mov', 'ProRes').help, /^It uses ProRes video/);
  assert.match(L.videoProblemText('format', 'a.mp4', 'H.264').help, /10-bit/);
  assert.equal(L.videoProblemShort('format', 'H.265 (HEVC)'), "H.265 (HEVC) video, which the game can't play");
  assert.match(L.videoProblemText('empty', 'a.mp4').title, /a\.mp4 is empty/);
});

test('funscripts: reading the file', () => {
  const a = plain(L.parseFunscript('\uFEFF' + JSON.stringify({ actions: [{ at: 500, pos: 90 }, { at: 0, pos: 10 }, { at: 250, pos: 150 }, { at: 250, pos: 40 }, { at: -5, pos: 1 }, { at: 'x', pos: 2 }] })));
  assert.deepEqual(a, [{ at: 0, pos: 10 }, { at: 250, pos: 40 }, { at: 500, pos: 90 }]); // sorted, one per time, bad moves left out
  assert.deepEqual(plain(L.parseFunscript('{"inverted":true,"actions":[{"at":0,"pos":20},{"at":100,"pos":120}]}')), [{ at: 0, pos: 80 }, { at: 100, pos: 0 }]);
  assert.throws(() => L.parseFunscript('nope'), /not valid JSON/);
  assert.throws(() => L.parseFunscript('{"version":"1.0"}'), /no "actions" list/);
  assert.throws(() => L.parseFunscript('{"actions":[]}'), /no moves/);
});

test('funscripts: which video a funscript belongs to', () => {
  assert.equal(L.funscriptBase('Clip 42.funscript'), 'clip 42');
  assert.equal(L.funscriptBase('Clip 42.mp4.funscript'), 'clip 42');
  assert.equal(L.funscriptBase('clip 42.MP4'), 'clip 42');
  assert.equal(L.funscriptBase('Clip 42.roll.funscript'), 'clip 42.roll'); // an extra axis: matches no video
  assert.equal(L.isFunscriptName('a.FunScript'), true);
  assert.equal(L.isFunscriptName('a.mp4'), false);
});

test('funscripts: following the video', () => {
  const a = [{ at: 0, pos: 0 }, { at: 1000, pos: 100 }, { at: 1500, pos: 100 }, { at: 1600, pos: 0 }];
  assert.equal(L.funscriptNext(a, -10), 0);
  assert.equal(L.funscriptNext(a, 0), 1); // at a move: head for the next one
  assert.equal(L.funscriptNext(a, 999), 1);
  assert.equal(L.funscriptNext(a, 1000), 2);
  assert.equal(L.funscriptNext(a, 5000), 4); // past the end
  // positions inside the stroke range you picked
  assert.equal(L.strokePosition(50, 0, 100, false), 0.5);
  assert.equal(L.strokePosition(100, 20, 80, false), 0.8);
  assert.equal(L.strokePosition(100, 20, 80, true), 0.2);
  assert.equal(L.strokePosition(0, 80, 20, false), 0.2); // lowest and highest swapped
  assert.equal(L.strokePosition(250, 0, 100, false), 1);
  // vibrators: faster is stronger, a pause is off
  assert.equal(L.funscriptVibe(a, 0, 0, 100), 0);
  assert.equal(L.funscriptVibe(a, 1, 0, 100), 0.25); // 100 in 1 s
  assert.equal(L.funscriptVibe(a, 2, 0, 100), 0); // holding still
  assert.equal(L.funscriptVibe(a, 3, 0, 100), 1); // 100 in 0.1 s: full
  assert.equal(L.funscriptVibe(a, 3, 0, 60), 0.6);
  assert.equal(L.funscriptVibe(a, 1, 20, 100), 0.4);
});

test('Remix: the video in 3 to 5 jumbled parts, the first part first, every second once', () => {
  assert.equal(L.remixPlan(8, seeded(1)), null, 'too short to cut up');
  const short = plain(L.remixPlan(12, seeded(3)));
  assert.equal(short.length, 4); assert.deepEqual(short[3], { start: 9, end: 12 }, 'a 12 s video: 3 parts and its last 3 seconds');
  for (const [duration, parts] of [[45, 3], [150, 4], [400, 5]]) {
    for (let seed = 1; seed <= 200; seed++) {
      const plan = plain(L.remixPlan(duration, seeded(seed)));
      assert.equal(plan.length, parts + 1, 'the parts and a small last one');
      assert.equal(plan[0].start, 0, 'the first part stays first');
      const last = plan[plan.length - 1], tail = Math.min(12, Math.max(3, duration * 0.08));
      assert.equal(last.end, duration, 'the video\'s ending plays last');
      assert.ok(Math.abs(last.end - last.start - tail) < 1e-9, 'a small last part: 8%, 3 to 12 seconds');
      plan.slice(0, -1).forEach(p => assert.ok(p.end - p.start > last.end - last.start, 'the last part is the smallest'));
      plan.forEach((p, i) => { if (i > 0) assert.notEqual(p.start, plan[i - 1].end, 'every cut jumps: never two parts in their normal order'); });
      const byStart = plan.slice().sort((a, b) => a.start - b.start);
      byStart.forEach((p, i) => {
        assert.ok(p.end > p.start);
        if (i > 0) assert.equal(p.start, byStart[i - 1].end, 'no gap and no overlap');
      });
      assert.equal(byStart[byStart.length - 1].end, duration, 'as long as the video');
    }
  }
});

test('Dimensional switch: 1, 2 or 3 switches by length, in order, inside the video', () => {
  assert.deepEqual(plain(L.dimensionSwitchPoints(10, seeded(1))), []);
  for (const [duration, count] of [[40, 1], [120, 2], [600, 3]]) {
    for (let seed = 1; seed <= 200; seed++) {
      const pts = plain(L.dimensionSwitchPoints(duration, seeded(seed)));
      assert.equal(pts.length, count);
      pts.forEach((p, i) => {
        assert.ok(p > 0.1 && p < 0.9, 'not right at the start or the end');
        if (i > 0) assert.ok(p > pts[i - 1], 'in order');
      });
    }
  }
});

test('Chopsticks: spaces 51-74 give a common card, 76-99 a rare card', () => {
  for (let n = 1; n <= 50; n++) assert.equal(L.chopTier(n), null, 'space ' + n);
  for (let n = 51; n <= 74; n++) assert.equal(L.chopTier(n), 'common', 'space ' + n);
  assert.equal(L.chopTier(75), 'common'); // a checkpoint, never offered in the picker
  for (let n = 76; n <= 99; n++) assert.equal(L.chopTier(n), 'rare', 'space ' + n);
  // the picker colors each space by chopTier, with a key for the three kinds; the card says the same ranges
  assert.match(html, /<span class="ck rare"><i class="ck-card"><\/i>Rare card<\/span>/);
  assert.match(html, /<span class="ck common"><i class="ck-card"><\/i>Common card<\/span>/);
  assert.match(html, /<span class="ck none"><i class="ck-card"><\/i>No card<\/span>/);
  assert.match(html, /Spaces 51-74 also give \*a common card\*, 76-99 \*a rare card\*/);
});

test('shorter rounds: Random Die cuts 35%, Speed Demon 5%, both multiply', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' is not ' + b);
  close(L.roundCutFraction(false, false), 1);
  close(L.roundCutFraction(false, true), 0.65);
  close(L.roundCutFraction(true, false), 0.95);
  close(L.roundCutFraction(true, true), 0.95 * 0.65);
  // a 111 s round with Random Die ends at about 72 s
  close(111 * L.roundCutFraction(false, true), 72.15);
  // the card text says the same
  assert.match(html, /\*Rounds are 35% shorter\.\*/);
});

test('Holy fountains: only on the two upper sections, never on a checkpoint or a taken space', () => {
  const CP = new Set([1, 25, 50, 75, 100]);
  const isCp = n => CP.has(n);
  for (let seed = 1; seed <= 400; seed++) {
    const taken = new Set([55, 60, 80, 90, 99]);
    const spaces = plain(L.placeFountains(2, 51, isCp, taken, seeded(seed)));
    assert.equal(spaces.length, 2);
    assert.notEqual(spaces[0], spaces[1]);
    assert.ok(spaces[0] < spaces[1], 'in board order');
    for (const n of spaces) {
      assert.ok(n >= 51 && n <= 99, n + ' is outside 51-99 (seed ' + seed + ')');
      assert.ok(!CP.has(n), n + ' is a checkpoint');
      assert.ok(!taken.has(n), n + ' is already taken');
    }
  }
  // a full board places as many as fit, and no more
  const almostFull = new Set(); for (let n = 51; n <= 99; n++) if (n !== 70) almostFull.add(n);
  assert.deepEqual(plain(L.placeFountains(2, 51, isCp, almostFull, seeded(3))), [70]);
  // every free space can come up
  const seen = new Set();
  for (let seed = 1; seed <= 2000; seed++) L.placeFountains(1, 51, isCp, new Set(), seeded(seed)).forEach(n => seen.add(n));
  assert.equal(seen.size, 48); // 51-99 is 49 spaces, minus checkpoint 75
});

test('stacking cards: copies count, and losing one takes only one copy', () => {
  const hand = ['comfyPillow', 'carveOneOut', 'comfyPillow', 'speedDemon', 'comfyPillow'];
  assert.equal(L.cardCopies(hand, 'comfyPillow'), 3);
  assert.equal(L.cardCopies(hand, 'speedDemon'), 1);
  assert.equal(L.cardCopies(hand, 'wings'), 0);
  const less = plain(L.withoutOneCopy(hand, 'comfyPillow'));
  assert.equal(L.cardCopies(less, 'comfyPillow'), 2);
  assert.deepEqual(less, ['carveOneOut', 'comfyPillow', 'speedDemon', 'comfyPillow']);
  assert.deepEqual(plain(hand), ['comfyPillow', 'carveOneOut', 'comfyPillow', 'speedDemon', 'comfyPillow'], 'the hand itself is not changed');
  assert.deepEqual(plain(L.withoutOneCopy(hand, 'wings')), plain(hand)); // a card you don't have: nothing changes
  // both stacking cards are marked to stack, and say so
  assert.match(html, /comfyPillow: +\{ name: 'Comfy Pillow', kind: 'persist'[^}]*stack: true/);
  assert.match(html, /carveOneOut: +\{ name: 'Carve One Out', kind: 'persist'[^}]*stack: true/);
  assert.match(html, /Each extra copy adds 5 more\./);
});

test('Golden Ticket and Magpie: rare, one ticket at a time, and the card text matches the rules', () => {
  // rare by default (weights 3-4 are rare) when no weight is saved yet
  assert.match(html, /const CARD_BASE_WEIGHT = \{ goldenTicket: 3, magpie: 4, comfyPillow: 4, scramble: 3 \}/); // Comfy Pillow (4) and Scramble (3) rare too
  // a ticket is never offered while you hold one (it can't buy another)
  assert.match(html, /if \(k === 'goldenTicket' && onceCount\('goldenTicket'\) > 0\) return false;/);
  // checkpoint picks only, until the last one is behind you
  assert.match(html, /const ticket = !fairy && picks\.length >= 2 && goldenTicketFor\(!chestDraft\);/);
  assert.match(html, /desc: 'At your next checkpoint card pick, \*keep 2 cards\*\. After the last checkpoint pick, it works on the next card pick instead\.'/);
  // Magpie: 25% per invasion, on both kinds of invasion
  assert.match(html, /if \(!hasPersist\('magpie'\) \|\| Math\.random\(\) >= 0\.25\) return;/);
  assert.equal((html.match(/magpieOnInvasion\(\);/g) || []).length, 2);
  assert.match(html, /desc: 'Every invasion has a \*25% chance to bring you a card\*\.'/);
});

// ---- MP4 sound index and Stutter ----
// a box: 4-byte size, 4-letter type, then its contents
function box(type, ...parts) {
  const body = Buffer.concat(parts.map(p => Buffer.isBuffer(p) ? p : Buffer.from(p)));
  const h = Buffer.alloc(8); h.writeUInt32BE(8 + body.length); h.write(type, 4, 'latin1');
  return Buffer.concat([h, body]);
}
const be32 = (...v) => { const b = Buffer.alloc(4 * v.length); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
const be16 = (...v) => { const b = Buffer.alloc(2 * v.length); v.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
// a small moov: a video track (left out of the answer) and an AAC track of 10 pieces in 3 chunks
function testMoov({ wide = false } = {}) {
  const hdlr = t => box('hdlr', be32(0, 0), Buffer.from(t, 'latin1'), be32(0, 0, 0), Buffer.from([0]));
  const video = box('trak', box('mdia', box('mdhd', be32(0, 0, 0, 90000, 0)), hdlr('vide'), box('minf', box('stbl'))));
  // esds: ES descriptor > decoder config (AAC, 0x40) > setup bytes 0x11 0x90 (AAC-LC, 48 kHz, 2 channels)
  const esds = box('esds', be32(0), Buffer.from([0x03, 25, 0, 1, 0, 0x04, 17, 0x40, 0x15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x05, 2, 0x11, 0x90, 0x06, 1, 2]));
  const mp4a = box('mp4a', Buffer.alloc(6), be16(1), be16(0, 0), be32(0), be16(2, 16, 0, 0), be32(44100 * 65536), esds); // header says 44.1 kHz: the setup bytes win
  const stsd = box('stsd', be32(0, 1), mp4a);
  const stts = box('stts', be32(0, 1, 10, 1024));
  const stsc = box('stsc', be32(0, 2, 1, 4, 1, 3, 2, 1)); // chunks 1-2: 4 pieces each, chunk 3: 2
  const sizes = [100, 110, 120, 130, 140, 150, 160, 170, 180, 190];
  const stsz = box('stsz', be32(0, 0, 10, ...sizes));
  const chunks = [1000, 5000, 9000];
  const co = wide ? box('co64', be32(0, 3), ...chunks.map(c => be32(0, c))) : box('stco', be32(0, 3, ...chunks));
  const elst = box('elst', be32(0, 1, 10000, 1024, 0x10000)); // skip the encoder's first 1024 samples
  const audio = box('trak', box('edts', elst), box('mdia', box('mdhd', be32(0, 0, 0, 48000, 10240)), hdlr('soun'), box('minf', box('stbl', stsd, stts, stsc, stsz, co))));
  return box('moov', box('mvhd', be32(0, 0, 0, 1000, 213)), video, audio);
}

test('MP4 sound index: format, where each piece is, its time and the lead-in to skip', () => {
  for (const wide of [false, true]) {
    const t = L.mp4AudioTrack(new Uint8Array(testMoov({ wide })));
    assert.ok(t, 'found the sound track');
    assert.equal(t.codec, 'mp4a.40.2');
    assert.equal(t.sampleRate, 48000);
    assert.equal(t.channels, 2);
    assert.deepEqual([...t.description], [0x11, 0x90]);
    assert.equal(t.count, 10);
    assert.deepEqual([...t.offsets], [1000, 1100, 1210, 1330, 5000, 5140, 5290, 5450, 9000, 9180]);
    assert.equal(t.times[3], 3072);
    assert.equal(t.times[10], 10240);
    assert.equal(t.skip, 1024 / 48000);
    assert.equal(t.delay, 0);
  }
  // no sound track: null
  const noSound = box('moov', box('mvhd', be32(0, 0, 0, 1000, 213)));
  assert.equal(L.mp4AudioTrack(new Uint8Array(noSound)), null);
});

test('MP4 sound index: the bytes to read, neighbours read together', () => {
  const t = L.mp4AudioTrack(new Uint8Array(testMoov()));
  // everything: one read per chunk (the chunks are 3.5 KB apart, past a 1 KB gap limit)
  const all = plain(L.mp4AudioRuns(t, 0, 1, 1024));
  assert.deepEqual(all, [{ at: 1000, len: 460, first: 0, last: 4 }, { at: 5000, len: 620, first: 4, last: 8 }, { at: 9000, len: 370, first: 8, last: 10 }]);
  // with a big enough gap limit they become one read
  assert.deepEqual(plain(L.mp4AudioRuns(t, 0, 1)), [{ at: 1000, len: 8370, first: 0, last: 10 }]);
  // from piece 7 on (0.128 s): two pieces before it come too, to warm the decoder up
  const late = plain(L.mp4AudioRuns(t, 7 * 1024 / 48000 - 1024 / 48000 + 0.001, 1, 1024));
  assert.equal(late[0].first, 5);
});

// an onset curve with clicks at `bpm` from `from` to `to` seconds (86 frames a second)
function clicks(curve, fps, from, to, bpm) {
  for (let t = from; t < to; t += 60 / bpm) { const f = Math.round(t * fps); if (f < curve.length) curve[f] = 1; }
}

test('tempo: a steady click track', () => {
  const fps = 86, o = new Float32Array(fps * 30);
  clicks(o, fps, 0, 30, 128);
  const r = L.tempoOf(L.smoothOnsets(o), fps);
  assert.ok(Math.abs(r.bpm - 128) < 1.5, 'found ' + r.bpm);
  assert.ok(r.strength > 0.5);
});

test('Stutter: the part with the highest clear beat comes first, starting on a beat', () => {
  const fps = 86, o1 = new Float32Array(fps * 90), o2 = new Float32Array(fps * 90);
  clicks(o1, fps, 0, 40, 96); clicks(o1, fps, 40, 60, 150); clicks(o1, fps, 60, 90, 110);
  o2.set(o1);
  const win = 10 * fps, windows = [];
  for (let s = 0; s + win <= o1.length; s += 2 * fps) windows.push(L.stutterWindow(o1, o2, s, win, fps));
  const c = plain(L.stutterCandidates(windows));
  assert.ok(c.length >= 3);
  assert.ok(c[0][0] >= 40 && c[0][0] + 8 * 0.4 <= 60, 'fastest part starts at ' + c[0][0] + ' (8 beats stay inside it)');
  assert.ok(Math.abs(c[0][1] - 150) < 3, 'its BPM ' + c[0][1]);
  assert.ok(Math.abs(c[0][2] - 0.4) < 0.01, 'its beat ' + c[0][2]);
  // on a beat: the start is one of the clicks
  const k = (c[0][0] - 40) / 0.4;
  assert.ok(Math.abs(k - Math.round(k)) < 0.05, 'on a beat');
  // never overlapping
  for (let i = 1; i < c.length; i++) assert.ok(c.slice(0, i).every(x => Math.abs(x[0] - c[i][0]) >= 10));
  // no clear beat anywhere: the busiest part, on a half-second beat
  const quiet = new Float32Array(fps * 40), busy = new Float32Array(fps * 40);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < quiet.length; f++) quiet[f] = rnd() * (f > 20 * fps && f < 30 * fps ? 1 : 0.1);
  busy.set(quiet);
  const w2 = [];
  for (let s = 0; s + win <= quiet.length; s += 2 * fps) w2.push(L.stutterWindow(quiet, busy, s, win, fps));
  const c2 = plain(L.stutterCandidates(w2));
  if (c2[0][1] === 0) { assert.ok(c2[0][0] >= 18 && c2[0][0] <= 22, 'busiest part ' + c2[0][0]); assert.equal(c2[0][2], 0.5); }
});

test('Stutter with a funscript: the quickest strokes', () => {
  const actions = [];
  let at = 0;
  const strokes = (n, ms) => { for (let i = 0; i < n; i++) { actions.push({ at, pos: 0 }); actions.push({ at: at + ms / 2, pos: 90 }); at += ms; } };
  strokes(20, 1000); strokes(25, 400); strokes(20, 800);
  actions.push({ at, pos: 0 });
  const c = plain(L.funscriptStutter(actions));
  assert.ok(c[0][0] >= 20 && c[0][0] < 30, 'fastest strokes start at ' + c[0][0]);
  assert.ok(Math.abs(c[0][2] - 0.4) < 0.01, 'one stroke ' + c[0][2]);
  assert.deepEqual(plain(L.funscriptStutter([{ at: 0, pos: 50 }])), []);
});

test('Stutter: which part a round repeats, and how many times', () => {
  const cands = [[50, 150, 0.4], [10, 120, 0.5], [80, 100, 0.6]];
  assert.deepEqual(plain(L.stutterChoose(cands, { from: 0, to: 100, beats: 4 })), { start: 50, len: 1.6 });
  // already past the best part: the next best still to come
  assert.deepEqual(plain(L.stutterChoose(cands, { from: 60, to: 100, beats: 4 })), { start: 80, len: 2.4 });
  // the round ends before it (a shorter round)
  assert.equal(L.stutterChoose(cands, { from: 60, to: 81, beats: 4 }), null);
  // a Remix: only inside one of its parts
  assert.deepEqual(plain(L.stutterChoose(cands, { from: 0, to: 100, beats: 8, segments: [{ start: 0, end: 30 }, { start: 30, end: 52 }] })), { start: 10, len: 4 });
  assert.equal(L.stutterChoose([], { from: 0, to: 100 }), null);
  // repeats: the setting, give or take one
  assert.equal(L.stutterRepeatCount(4, () => 0), 3);
  assert.equal(L.stutterRepeatCount(4, () => 0.99), 5);
  assert.equal(L.stutterRepeatCount(2, () => 0), 1);
  assert.equal(L.stutterRepeatsLabel(4), '3–5 times');
});

test('Merchant: his price goes by the video length', () => {
  const lens = [60, 100, 150, 200, 300, 400];
  assert.equal(L.merchantPrice(60, lens), 'modest');
  assert.equal(L.merchantPrice(100, lens), 'modest');
  assert.equal(L.merchantPrice(150, lens), 'fair');
  assert.equal(L.merchantPrice(200, lens), 'fair');
  assert.equal(L.merchantPrice(300, lens), 'soul');
  assert.equal(L.merchantPrice(400, lens), 'soul');
  // all long videos: still ranked against each other
  assert.deepEqual([300, 400, 500].map(x => L.merchantPrice(x, [300, 400, 500])), ['modest', 'fair', 'soul']);
  // fewer than 3: the minutes
  assert.equal(L.merchantPrice(90, [90, 500]), 'modest');
  assert.equal(L.merchantPrice(180, [180]), 'fair');
  assert.equal(L.merchantPrice(300, [300]), 'soul');
  // unknown lengths aren't ranked; no length at all: fair
  assert.equal(L.merchantPrice(300, [300, 0, 0, 0]), 'soul');
  assert.equal(L.merchantPrice(0, lens), 'fair');
  // all the same length: the middle
  assert.equal(L.merchantPrice(200, [200, 200, 200]), 'fair');
  assert.equal(L.MERCHANT_PRICE_LINE.soul, 'The merchant asks for your soul');
});

test('Unnumbered folders: the length range', () => {
  assert.equal(L.normalizeLenLimit(''), null);
  assert.equal(L.normalizeLenLimit(0), null);
  assert.equal(L.normalizeLenLimit('abc'), null);
  assert.equal(L.normalizeLenLimit(-2), null);
  assert.equal(L.normalizeLenLimit('2.54'), 2.5);
  assert.equal(L.inLengthRange(100, null, null), true);
  assert.equal(L.inLengthRange(100, 2, null), false);   // 1:40 is under 2 minutes
  assert.equal(L.inLengthRange(120, 2, null), true);    // exactly 2 minutes fits
  assert.equal(L.inLengthRange(300, null, 4), false);   // 5:00 is over 4 minutes
  assert.equal(L.inLengthRange(240, 1, 4), true);
  assert.equal(L.inLengthRange(200, 4, 2), true);       // the wrong way round: swapped
  assert.equal(L.inLengthRange(300, 4, 2), false);
});
