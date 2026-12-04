#!/usr/bin/env node
/**
 * Unpacks SFX zips you downloaded into ./assets-src and builds
 * site/assets/sfx/manifest.json that the AI editor reads.
 *
 *   node scripts/build-sfx-manifest.js
 *
 * Put each pack's .zip in ./assets-src (see site/assets/sfx/CREDITS.md for where to get them).
 * Already-extracted folders under site/assets/sfx/<pack>/ are scanned too, so you can also
 * unzip by hand. Remove a pack = delete its folder and re-run; nothing else references it.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SRC = path.join(__dirname, '..', 'assets-src');
const OUT = path.join(__dirname, '..', 'site', 'assets', 'sfx');
const AUDIO = /\.(wav|ogg|mp3)$/i;

// filename keyword -> category. First match wins, order matters.
const RULES = [
  ['whoosh', /whoosh|swoosh|swish|woosh|transition|sweep|rise/i],
  ['impact', /impact|hit|thud|boom|slam|punch/i],
  ['glitch', /glitch|digital|zap|laser|beep|static|data/i],
  ['click',  /click|tick|switch|toggle|tap|button/i],
  ['pop',    /pop|pluck|bong|confirm|select|bubble|drop|text/i],
];

function slug(s) { return s.toLowerCase().replace(/\.zip$/i, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

function unzip(zip, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const attempts = [
    ['unzip', ['-o', '-q', zip, '-d', dest]],
    ['tar', ['-xf', zip, '-C', dest]],
    ['powershell', ['-NoProfile', '-Command', `Expand-Archive -Force -LiteralPath '${zip}' -DestinationPath '${dest}'`]],
  ];
  for (const [cmd, args] of attempts) {
    const r = spawnSync(cmd, args, { stdio: 'ignore' });
    if (r.status === 0) return true;
  }
  return false;
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

function durationSeconds(file) {
  const result = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file], { encoding: 'utf8' });
  const duration = Number(result.stdout?.trim());
  return result.status === 0 && Number.isFinite(duration) && duration > 0 ? Math.round(duration * 1000) / 1000 : undefined;
}

fs.mkdirSync(OUT, { recursive: true });
if (fs.existsSync(SRC)) {
  for (const z of fs.readdirSync(SRC).filter((f) => /\.zip$/i.test(f))) {
    const dest = path.join(OUT, slug(z));
    if (fs.existsSync(dest)) { console.log(`skip ${z} (already extracted)`); continue; }
    console.log(unzip(path.join(SRC, z), dest) ? `extracted ${z}` : `FAILED to extract ${z} (unzip it manually into ${dest})`);
  }
}

const categories = { whoosh: [], pop: [], click: [], impact: [], glitch: [] };
const packs = fs.readdirSync(OUT, { withFileTypes: true }).filter((e) => e.isDirectory());
for (const pack of packs) {
  const files = walk(path.join(OUT, pack.name)).filter((f) => AUDIO.test(f));
  const byBase = new Map();
  for (const f of files) {
    const key = path.join(path.dirname(f), path.basename(f).replace(AUDIO, ''));
    const prev = byBase.get(key);
    if (!prev || /\.wav$/i.test(f)) byBase.set(key, f); // prefer wav over ogg/mp3
  }
  for (const f of byBase.values()) {
    const rel = path.relative(OUT, f).split(path.sep).join('/');
    const hit = RULES.find(([, re]) => re.test(path.basename(f)));
    if (hit) {
      const duration = durationSeconds(f);
      categories[hit[0]].push({ file: rel, pack: pack.name, ...(duration ? { duration } : {}) });
    }
  }
}

fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), categories }, null, 2));
for (const [k, v] of Object.entries(categories)) console.log(`${k.padEnd(7)} ${v.length}`);
console.log('wrote site/assets/sfx/manifest.json');
