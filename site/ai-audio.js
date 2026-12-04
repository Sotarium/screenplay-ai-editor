/* ScreenPlay AI audio + cut helpers.
 * Loaded before ai-edit.js. Exposes window.SPAudio (also module.exports for tests). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SPAudio = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const round2 = (v) => Math.round(v * 100) / 100;

  // How aggressive the transcript-based cutter is.
  const LEVELS = {
    relaxed:  { maxGap: 0.90, pad: 0.18, fillers: true,  stutters: false },
    balanced: { maxGap: 0.55, pad: 0.12, fillers: true,  stutters: true  },
    tight:    { maxGap: 0.35, pad: 0.08, fillers: true,  stutters: true  },
  };

  const FILLERS = new Set(['um', 'umm', 'uh', 'uhh', 'uhm', 'er', 'erm', 'ah', 'ahh', 'hmm', 'hm', 'mm', 'mhm', 'eh']);
  const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9']/g, '');

  /**
   * Build the list of spans to REMOVE from the clip (seconds, clip-relative).
   * words: [{text,start,end}] in asset time; clipOffset converts to clip time.
   * silentSpans: spans already found by the audio decoder (clip-relative).
   * Returns { spans, stats } where stats has seconds removed per reason.
   */
  function buildCutSpans({ words = [], silentSpans = [], duration, clipOffset = 0, level = 'balanced' }) {
    const cfg = LEVELS[level] || LEVELS.balanced;
    const dur = Number(duration) || 0;
    const stats = { fillers: 0, stutters: 0, gaps: 0, silences: 0 };
    const raw = [];
    const add = (start, end, reason, min = 0.12) => {
      const s = clamp(start, 0, dur);
      const e = clamp(end, 0, dur);
      if (e - s < min) return;
      raw.push({ start: s, end: e, reason });
    };

    const w = words
      .map((x) => ({ text: norm(x.text), start: (x.start || 0) - clipOffset, end: (x.end || 0) - clipOffset }))
      .filter((x) => x.text && x.end > 0 && x.start < dur)
      .sort((a, b) => a.start - b.start);

    if (w.length) {
      // Dead air before first / after last word, and between words.
      if (w[0].start > cfg.maxGap) add(0, w[0].start - cfg.pad, 'gaps');
      for (let i = 0; i < w.length - 1; i++) {
        const gap = w[i + 1].start - w[i].end;
        if (gap > cfg.maxGap) add(w[i].end + cfg.pad, w[i + 1].start - cfg.pad, 'gaps');
      }
      const tail = dur - w[w.length - 1].end;
      if (tail > cfg.maxGap) add(w[w.length - 1].end + cfg.pad, dur, 'gaps');

      for (let i = 0; i < w.length; i++) {
        const cur = w[i];
        if (cfg.fillers && FILLERS.has(cur.text)) {
          // shrink slightly so we never clip the neighbouring words
          add(cur.start + 0.02, Math.min(cur.end - 0.02, cur.start + 1.2), 'fillers');
          continue;
        }
        const next = w[i + 1];
        if (cfg.stutters && next && next.text === cur.text && cur.text.length <= 4 && next.start - cur.end < 0.5) {
          add(cur.start + 0.01, next.start - 0.01, 'stutters', 0.08); // keep the second take
        }
      }
    }
    for (const s of silentSpans) add(s.start, s.end, 'silences');

    // Merge overlaps; attribute each merged span to the reason that covers most of it.
    raw.sort((a, b) => a.start - b.start);
    const spans = [];
    for (const r of raw) {
      const last = spans[spans.length - 1];
      if (last && r.start <= last.end + 0.05) {
        last.end = Math.max(last.end, r.end);
        last.reasons[r.reason] = (last.reasons[r.reason] || 0) + (r.end - r.start);
      } else {
        spans.push({ start: r.start, end: r.end, reasons: { [r.reason]: r.end - r.start } });
      }
    }
    const out = spans.map((s) => {
      const reason = Object.entries(s.reasons).sort((a, b) => b[1] - a[1])[0][0];
      stats[reason] += s.end - s.start;
      return { start: round2(s.start), end: round2(s.end), reason };
    });
    for (const k of Object.keys(stats)) stats[k] = round2(stats[k]);
    return { spans: out, stats, removed: round2(out.reduce((n, s) => n + (s.end - s.start), 0)) };
  }

  /** Lower an SFX volume when speech is loud at that moment so it never masks the voice. */
  function duckVolume(audioInfo, relT, base) {
    if (!audioInfo?.bins?.length) return base;
    const i = clamp(Math.floor(relT / (audioInfo.binSec || 0.1)), 0, audioInfo.bins.length - 1);
    let peak = 0;
    for (let k = Math.max(0, i - 2); k <= Math.min(audioInfo.bins.length - 1, i + 2); k++) peak = Math.max(peak, audioInfo.bins[k]);
    const speaking = peak > (audioInfo.median || 0) * 1.1;
    return round2(clamp(speaking ? base * 0.55 : base, 0.06, 0.6));
  }

  /** Gain that brings typical speech (p75 RMS) to a consistent level. 1 = leave alone. */
  function loudnessGain(audioInfo, targetRms = 0.1) {
    const ref = audioInfo?.p75;
    if (!audioInfo?.hasAudio || !ref || ref < 0.003) return 1;
    return round2(clamp(targetRms / ref, 0.5, 3));
  }

  // ---- SFX manifest -------------------------------------------------------
  let manifestPromise = null;
  const lastPick = {};
  function loadManifest(url = '/assets/sfx/manifest.json') {
    if (!manifestPromise) {
      manifestPromise = fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    }
    return manifestPromise;
  }
  /** Pick a sound for a kind (whoosh|pop|click|impact|glitch), never the same file twice in a row. */
  function pickSfx(manifest, kind, rng = Math.random) {
    const list = (manifest?.categories?.[kind] || []).filter((f) => f.present !== false);
    if (!list.length) return null;
    const pool = list.length > 1 ? list.filter((f) => f.file !== lastPick[kind]) : list;
    const choice = pool[Math.floor(rng() * pool.length)];
    lastPick[kind] = choice.file;
    return choice;
  }

  return { LEVELS, buildCutSpans, duckVolume, loudnessGain, loadManifest, pickSfx };
});
