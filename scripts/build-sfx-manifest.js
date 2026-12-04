#!/usr/bin/env node
/**
 * Unpacks SFX zips you downloaded into ./assets-src and builds
 * site/assets/sfx/manifest.json. It also enriches the existing VFX manifest
 * with lightweight preview metadata/thumbnails; originals remain untouched.
 *
 *   node scripts/build-sfx-manifest.js
 *
 * Put each pack's .zip in ./assets-src (see site/assets/sfx/CREDITS.md for where to get them).
 * Already-extracted folders under site/assets/sfx/<pack>/ are scanned too.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const SRC = path.join(__dirname, '..', 'assets-src');
const OUT = path.join(__dirname, '..', 'site', 'assets', 'sfx');
const VFX_OUT = path.join(__dirname, '..', 'site', 'assets', 'vfx');
const AUDIO = /\.(wav|ogg|mp3)$/i;
const CC0_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';
const PACK_NAMES = {
  'kenney-interface-sounds': 'Kenney Interface Sounds',
  'kenney-ui-audio': 'Kenney UI Audio',
  'kenney-impact-sounds': 'Kenney Impact Sounds',
  'kenney-digital-audio': 'Kenney Digital Audio',
};

// Filename keyword -> category. First match wins, order matters.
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
    const result = spawnSync(cmd, args, { stdio: 'ignore' });
    if (result.status === 0) return true;
  }
  return false;
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}
function durationSeconds(file) {
  const result = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file], { encoding: 'utf8' });
  const duration = Number(result.stdout?.trim());
  return result.status === 0 && Number.isFinite(duration) && duration > 0 ? Math.round(duration * 1000) / 1000 : undefined;
}
function fileMetadata(file) {
  const stat = fs.statSync(file);
  return { sizeBytes: stat.size, dateAdded: Math.round(stat.birthtimeMs || stat.mtimeMs || 0) };
}
function waveformPeaks(file, bins = 32) {
  // Decode sequentially at build time. The browser never fetches/decodes audio
  // merely to draw the Assets list. Keep decode output small and bounded.
  const result = spawnSync('ffmpeg', ['-v', 'error', '-t', '20', '-i', file, '-ac', '1', '-ar', '6000', '-f', 'f32le', '-'], {
    maxBuffer: 2 * 1024 * 1024, timeout: 10000,
  });
  const data = result.status === 0 ? result.stdout : null;
  if (!Buffer.isBuffer(data) || data.length < 4) return undefined;
  const samples = Math.floor(data.length / 4), peaks = [];
  for (let bin = 0; bin < bins; bin++) {
    const start = Math.floor(bin * samples / bins), end = Math.max(start + 1, Math.floor((bin + 1) * samples / bins));
    let peak = 0;
    for (let i = start; i < Math.min(samples, end); i++) peak = Math.max(peak, Math.abs(data.readFloatLE(i * 4)));
    peaks.push(Math.round(Math.min(1, peak) * 100) / 100);
  }
  return peaks;
}
function probeMedia(file) {
  const result = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  try {
    const data = JSON.parse(result.stdout || '{}');
    const video = (data.streams || []).find((stream) => stream.width || stream.height) || {};
    const duration = Number(data.format?.duration);
    return {
      ...(video.width ? { width: video.width } : {}),
      ...(video.height ? { height: video.height } : {}),
      ...(duration > 0 ? { duration: Math.round(duration * 1000) / 1000 } : {}),
    };
  } catch { return {}; }
}
function buildVfxPreviews() {
  const manifestPath = path.join(VFX_OUT, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return;
  let manifest;
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { return; }
  let changed = false;
  for (const asset of manifest.assets || []) {
    if (!asset.file) continue;
    const source = path.join(VFX_OUT, asset.file);
    if (!fs.existsSync(source)) continue;
    const ext = path.extname(asset.file);
    const thumbName = `${path.basename(asset.file, ext)}.thumb.webp`;
    const thumb = path.join(path.dirname(source), thumbName);
    if (!fs.existsSync(thumb) || fs.statSync(thumb).mtimeMs < fs.statSync(source).mtimeMs) {
      const args = ['-v', 'error'];
      if (/\.(webm|mp4|mov|m4v)$/i.test(asset.file)) args.push('-ss', '0.5');
      args.push('-i', source, '-frames:v', '1', '-vf', "scale='min(320,iw)':-2", '-c:v', 'libwebp', '-quality', '68', '-y', thumb);
      const result = spawnSync('ffmpeg', args, { stdio: 'ignore', timeout: 15000 });
      if (result.status !== 0) { console.warn(`thumbnail skipped: ${asset.file}`); continue; }
    }
    asset.thumbnailFile = path.relative(VFX_OUT, thumb).split(path.sep).join('/');
    Object.assign(asset, fileMetadata(source), probeMedia(source));
    changed = true;
  }
  if (changed) {
    manifest.generated = new Date().toISOString();
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  }
}

fs.mkdirSync(OUT, { recursive: true });
if (fs.existsSync(SRC)) {
  for (const zip of fs.readdirSync(SRC).filter((file) => /\.zip$/i.test(file))) {
    const dest = path.join(OUT, slug(zip));
    if (fs.existsSync(dest)) { console.log(`skip ${zip} (already extracted)`); continue; }
    console.log(unzip(path.join(SRC, zip), dest) ? `extracted ${zip}` : `FAILED to extract ${zip} (unzip it manually into ${dest})`);
  }
}

const categories = { whoosh: [], pop: [], click: [], impact: [], glitch: [] };
const packs = fs.readdirSync(OUT, { withFileTypes: true }).filter((entry) => entry.isDirectory());
for (const pack of packs) {
  const files = walk(path.join(OUT, pack.name)).filter((file) => AUDIO.test(file));
  const byBase = new Map();
  for (const file of files) {
    const key = path.join(path.dirname(file), path.basename(file).replace(AUDIO, ''));
    const previous = byBase.get(key);
    if (!previous || /\.wav$/i.test(file)) byBase.set(key, file); // Prefer WAV over OGG/MP3.
  }
  for (const file of byBase.values()) {
    const relative = path.relative(OUT, file).split(path.sep).join('/');
    const match = RULES.find(([, expression]) => expression.test(path.basename(file)));
    if (!match) continue;
    const duration = durationSeconds(file);
    const peaks = waveformPeaks(file);
    categories[match[0]].push({
      file: relative, pack: pack.name, packName: PACK_NAMES[pack.name] || pack.name,
      license: 'CC0 1.0', licenseUrl: CC0_URL, tags: [match[0], 'SFX'],
      ...fileMetadata(file), ...(duration ? { duration } : {}), ...(peaks ? { waveform: peaks } : {}),
    });
  }
}

fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), categories }, null, 2));
buildVfxPreviews();
for (const [category, entries] of Object.entries(categories)) console.log(`${category.padEnd(7)} ${entries.length}`);
console.log('wrote site/assets/sfx/manifest.json and enriched VFX previews');
