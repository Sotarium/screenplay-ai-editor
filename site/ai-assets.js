(() => {
  'use strict';

  const PREFS_KEY = 'stageos.assets.preferences.v2';
  const FAV_KEY = 'stageos.assets.favorites.v2';
  const AUDIO_ROOT = '/assets/sfx/';
  const VFX_ROOT = '/assets/vfx/';
  const MEDIA_ROOT = '/assets/';
  const CARD_H = 108;
  const LIST_H = 66;
  const BUFFER_ROWS = 3;
  const DEBOUNCE_MS = 150;
  const PARSE_CHUNK = 250;
  const PACK_NAMES = {
    'kenney-interface-sounds': 'Kenney Interface Sounds',
    'kenney-ui-audio': 'Kenney UI Audio',
    'kenney-impact-sounds': 'Kenney Impact Sounds',
    'kenney-digital-audio': 'Kenney Digital Audio',
    'dark-sci-fi-audio-pack': 'Dark Sci-Fi Audio Pack',
  };
  const EXTRA_MEDIA = [
    { file: 'music/airy.mp3', name: 'Airy', type: 'Music', category: 'Ambient music', pack: 'Dark Sci-Fi Audio Pack', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', duration: 64, sizeBytes: 2559999, kind: 'audio' },
    { file: 'xp-start-chrome-BktQOHjQ.svg', name: 'Windows Start Menu Chrome', type: 'Image', category: 'Desktop UI', pack: 'ScreenPlay UI assets', license: 'ScreenPlay bundled', width: 99, height: 30, sizeBytes: 4061, kind: 'image' },
    { file: 'xp-taskbar-trayNoClock-C2CWob4l.png', name: 'Windows Taskbar Tray', type: 'Image', category: 'Desktop UI', pack: 'ScreenPlay UI assets', license: 'ScreenPlay bundled', width: 151, height: 32, sizeBytes: 7257, kind: 'image' },
  ];

  function readJson(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value && typeof value === 'object' ? value : fallback; }
    catch { return fallback; }
  }
  const prefs = readJson(PREFS_KEY, {});
  const savedFavorites = readJson(FAV_KEY, []);
  const state = {
    open: typeof prefs.open === 'boolean' ? prefs.open : true,
    loaded: false, loading: false, items: [], filtered: [], favorites: new Set(Array.isArray(savedFavorites) ? savedFavorites : []),
    filters: { q: '', type: 'All', category: '', tag: '', pack: '', license: '', duration: '', quality: '', quick: '', ...(prefs.filters || {}) },
    sort: prefs.sort || 'name', view: prefs.view === 'list' ? 'list' : 'grid', top: Number(prefs.top) || 0, totalCount: 0,
    tile: null, panel: null, list: null, scroll: null, count: null, headerCount: null, status: null,
    filterMenu: null, activeAbort: null, searchTimer: 0, scrollTimer: 0, audio: null, video: null, hoverVideo: null, videoHost: null, videoAsset: null,
    videoTimer: 0, popup: null, mediaByPath: new Map(), mediaIndex: null, observer: null, observerRoot: null, loadController: null, loadGeneration: 0,
    lastWidth: 0, testSize: null, lastFilterMs: 0,
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function safeFile(file) {
    const text = String(file || '').replace(/\\/g, '/');
    return !!text && !text.startsWith('/') && !text.split('/').some((part) => part === '..' || part === '.');
  }
  function prettyBytes(value) {
    const n = Number(value) || 0;
    if (n <= 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
    return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
  }
  function formatTime(value) {
    const s = Number(value);
    if (!Number.isFinite(s) || s <= 0) return '';
    return s >= 60 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : `${s.toFixed(1)}s`;
  }
  function titleCase(value) {
    return String(value || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
  function packName(value) { return PACK_NAMES[value] || titleCase(value || 'Bundled assets'); }
  function qualityFor(width, height) {
    const w = Number(width) || 0, h = Number(height) || 0, long = Math.max(w, h);
    if (!long) return '';
    if (long >= 3840 || (w >= 3840 && h >= 2000)) return '4K';
    if (long >= 1920) return '1080p+';
    if (long >= 1280) return '720p';
    return 'Below 720p';
  }
  function normalized(value) { return String(value || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function itemRecord({ id, name, path, type, category, pack, license, kind, duration, sizeBytes, width, height, thumbnail, waveform, tags, licenseUrl, source, dateAdded }) {
    const safeTags = Array.isArray(tags) ? tags.map(String) : [];
    const w = Number(width) || 0, h = Number(height) || 0;
    const allSearch = [name, type, category, pack, license, ...safeTags].join(' ');
    return {
      id: String(id), name: String(name || 'Unnamed asset'), path, type: String(type || 'Other'), category: String(category || 'Uncategorized'),
      pack: String(pack || 'Bundled assets'), license: String(license || 'Unknown'), licenseUrl: licenseUrl || '', source: source || '',
      kind: kind || 'file', duration: Number.isFinite(Number(duration)) && Number(duration) > 0 ? Number(duration) : null,
      sizeBytes: Number(sizeBytes) || 0, width: w, height: h, quality: qualityFor(w, h), thumbnail: thumbnail || '',
      waveform: Array.isArray(waveform) ? waveform : null, tags: safeTags, dateAdded: Number(dateAdded) || 0,
      searchText: normalized(allSearch), mediaId: '',
    };
  }
  function fileUrl(root, file) { return `${root}${String(file).split('/').map(encodeURIComponent).join('/')}`; }
  function yieldToUi() {
    return new Promise((resolve) => {
      if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: 50 });
      else setTimeout(resolve, 0);
    });
  }

  async function parseCatalog(sfx, vfx) {
    const out = [];
    let processed = 0;
    for (const [category, entries] of Object.entries(sfx?.categories || {})) {
      for (const entry of entries || []) {
        if (!safeFile(entry.file)) continue;
        const leaf = entry.file.split('/').pop();
        const name = entry.name || leaf.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        const pack = entry.packName || packName(entry.pack || entry.file.split('/')[0]);
        out.push(itemRecord({
          id: `sfx:${entry.file}`, name, path: fileUrl(AUDIO_ROOT, entry.file), type: 'Audio', category: titleCase(category), pack,
          license: entry.license || 'CC0 1.0', licenseUrl: entry.licenseUrl || 'https://creativecommons.org/publicdomain/zero/1.0/',
          source: entry.source || '', kind: 'audio', duration: entry.duration, sizeBytes: entry.sizeBytes,
          waveform: entry.waveform, tags: entry.tags || [category, 'SFX'], dateAdded: entry.dateAdded || Date.parse(sfx.generated || '') || 0,
        }));
        if (++processed % PARSE_CHUNK === 0) await yieldToUi();
      }
    }
    for (const entry of vfx?.assets || []) {
      if (!safeFile(entry.file)) continue;
      const ext = entry.file.split('.').pop().toLowerCase();
      const kind = /^(webm|mp4|mov|m4v)$/.test(ext) ? 'video' : /^(mp3|ogg|wav|m4a|aac)$/.test(ext) ? 'audio' : 'image';
      out.push(itemRecord({
        id: `vfx:${entry.id || entry.file}`, name: entry.name || entry.file.split('/').pop(), path: fileUrl(VFX_ROOT, entry.file), type: 'VFX',
        category: entry.category || titleCase(entry.type || 'Overlay'), pack: entry.pack || 'VFX database', license: entry.license || 'Unknown',
          licenseUrl: entry.licenseUrl || '', source: entry.source || '', kind, duration: entry.duration, sizeBytes: entry.sizeBytes,
          width: entry.width, height: entry.height, thumbnail: entry.thumbnailFile ? fileUrl(VFX_ROOT, entry.thumbnailFile) : '',
          tags: entry.tags || [entry.type || 'VFX'], dateAdded: Date.parse(vfx.generated || '') || 0,
        }));
      if (++processed % PARSE_CHUNK === 0) await yieldToUi();
    }
    for (const extra of EXTRA_MEDIA) {
      if (!safeFile(extra.file)) continue;
      out.push(itemRecord({ ...extra, id: `bundled:${extra.file}`, path: fileUrl(MEDIA_ROOT, extra.file), dateAdded: Date.parse(sfx?.generated || '') || 0 }));
      if (++processed % PARSE_CHUNK === 0) await yieldToUi();
    }
    return out;
  }

  async function loadCatalog() {
    if (state.loaded || state.loading || !state.open) return;
    state.loading = true;
    const generation = ++state.loadGeneration;
    const controller = new AbortController(); state.loadController = controller;
    setStatus(state.testSize === null ? 'Loading bundled asset manifests…' : 'Building synthetic asset catalog…');
    try {
      if (state.testSize !== null) {
        const size = state.testSize;
        const items = await makeSyntheticItems(size);
        if (generation !== state.loadGeneration || !state.open || state.testSize !== size) return;
        state.items = items;
      } else {
        const [sfxResponse, vfxResponse] = await Promise.all([
          fetch('/assets/sfx/manifest.json', { cache: 'force-cache', signal: controller.signal }),
          fetch('/assets/vfx/manifest.json', { cache: 'force-cache', signal: controller.signal }),
        ]);
        if (!sfxResponse.ok) throw new Error(`SFX manifest returned ${sfxResponse.status}`);
        if (!vfxResponse.ok) throw new Error(`VFX manifest returned ${vfxResponse.status}`);
        const [sfx, vfx] = await Promise.all([sfxResponse.json(), vfxResponse.json()]);
        if (generation !== state.loadGeneration || !state.open) return;
        state.items = await parseCatalog(sfx, vfx);
        if (generation !== state.loadGeneration || !state.open) return;
      }
      state.loaded = true;
      buildFilterOptions();
      updateFiltered();
      setStatus('');
      renderWindow();
    } catch (error) {
      if (error?.name !== 'AbortError') setStatus(`Asset library unavailable: ${error?.message || error}`);
    } finally {
      if (generation === state.loadGeneration) { state.loading = false; state.loadController = null; }
    }
  }

  function setStatus(message) { if (state.status) state.status.textContent = message || ''; }
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ open: state.open, sort: state.sort, view: state.view, top: state.top, filters: state.filters })); } catch {}
  }
  function saveFavorites() { try { localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites])); } catch {} }
  function buildFilterOptions() {
    if (!state.filterMenu) return;
    const sets = {
      category: new Set(state.items.map((x) => x.category).filter(Boolean)),
      tag: new Set(state.items.flatMap((x) => x.tags).filter(Boolean)),
      pack: new Set(state.items.map((x) => x.pack).filter(Boolean)),
      license: new Set(state.items.map((x) => x.license).filter(Boolean)),
    };
    for (const key of Object.keys(sets)) {
      const select = state.filterMenu.querySelector(`[data-filter="${key}"]`);
      if (!select) continue;
      const current = state.filters[key] || '';
      const label = key === 'category' ? 'All categories' : key === 'tag' ? 'All tags' : key === 'pack' ? 'All packs' : 'All licenses';
      select.replaceChildren(new Option(label, ''), ...[...sets[key]].sort((a, b) => a.localeCompare(b)).map((value) => new Option(value, value)));
      if ([...sets[key]].includes(current)) select.value = current; else { select.value = ''; state.filters[key] = ''; }
    }
  }
  function projectUsage() {
    const api = window.__spAi;
    const project = api?.project;
    const used = new Set();
    if (!project) return used;
    const visited = new WeakSet();
    const visit = (node, depth = 0) => {
      if (!node || typeof node !== 'object' || depth > 9 || visited.has(node)) return;
      visited.add(node);
      if (Array.isArray(node)) { for (const child of node) visit(child, depth + 1); return; }
      if (typeof node.mediaId === 'string') used.add(node.mediaId);
      for (const [key, value] of Object.entries(node)) {
        if (key === 'mediaId' && typeof value === 'string') used.add(value);
        else if (value && typeof value === 'object') visit(value, depth + 1);
      }
    };
    visit(project);
    return used;
  }
  function mediaFor(item) {
    const api = window.__spAi;
    if (!api) return null;
    const cached = state.mediaByPath.get(item.path);
    if (cached) return cached;
    const leaf = decodeURIComponent(item.path.split('/').pop());
    const found = state.mediaIndex?.get(item.path) || state.mediaIndex?.get(leaf) || state.mediaIndex?.get(item.name) || null;
    if (found) { state.mediaByPath.set(item.path, found); return found; }
    return null;
  }
  function itemUsed(item, used) {
    const media = mediaFor(item);
    return !!media?.id && used.has(media.id);
  }
  function durationMatches(item, filter) {
    if (!filter) return true;
    if (item.duration == null) return filter === 'unknown';
    if (filter === 'lt1') return item.duration < 1;
    if (filter === '1to3') return item.duration >= 1 && item.duration <= 3;
    if (filter === '3to10') return item.duration > 3 && item.duration <= 10;
    if (filter === 'gt10') return item.duration > 10;
    return false;
  }
  function qualityMatches(item, filter) {
    if (!filter) return true;
    if (filter === '1080p') return item.width >= 1920 || item.height >= 1080;
    if (filter === '4k') return item.width >= 3840 || item.height >= 2160;
    if (filter === '720p') return (item.width >= 1280 || item.height >= 720) && item.width < 1920 && item.height < 1080;
    return item.width > 0 && item.height > 0 && item.width < 1280 && item.height < 720;
  }
  function updateFiltered() {
    const filterStart = performance.now();
    const f = state.filters, query = normalized(f.q), terms = query ? query.split(' ') : [];
    const used = f.quick === 'used' || f.quick === 'unused' ? projectUsage() : null;
    if (used) {
      state.mediaIndex = new Map();
      for (const media of Object.values(window.__spAi?.media || {})) {
        if (!media) continue;
        if (media._spAssetPath) state.mediaIndex.set(media._spAssetPath, media);
        if (media.name) state.mediaIndex.set(media.name, media);
      }
    } else state.mediaIndex = null;
    state.filtered = state.items.filter((item) => {
      if (f.type && f.type !== 'All' && item.type !== f.type) return false;
      if (terms.length && !terms.every((term) => item.searchText.includes(term))) return false;
      if (f.category && item.category !== f.category && !item.tags.includes(f.category)) return false;
      if (f.tag && !item.tags.includes(f.tag)) return false;
      if (f.pack && item.pack !== f.pack) return false;
      if (f.license && item.license !== f.license) return false;
      if (!durationMatches(item, f.duration)) return false;
      if (!qualityMatches(item, f.quality)) return false;
      if (f.quick === 'favorites' && !state.favorites.has(item.id)) return false;
      if (f.quick === 'used' && !itemUsed(item, used)) return false;
      if (f.quick === 'unused' && itemUsed(item, used)) return false;
      return true;
    });
    const compare = {
      name: (a, b) => a.name.localeCompare(b.name),
      date: (a, b) => (b.dateAdded || 0) - (a.dateAdded || 0) || a.name.localeCompare(b.name),
      duration: (a, b) => (a.duration ?? Infinity) - (b.duration ?? Infinity) || a.name.localeCompare(b.name),
      size: (a, b) => (b.sizeBytes || 0) - (a.sizeBytes || 0) || a.name.localeCompare(b.name),
    }[state.sort] || ((a, b) => a.name.localeCompare(b.name));
    state.filtered.sort(compare);
    const total = state.items.length, matches = state.filtered.length;
    state.totalCount = total;
    if (state.count) state.count.textContent = `${matches.toLocaleString()} of ${total.toLocaleString()} assets`;
    if (state.headerCount) state.headerCount.textContent = `${total.toLocaleString()}`;
    syncFilterButton();
    state.list?.classList.toggle('sp-assets-empty', matches === 0);
    renderWindow();
    state.lastFilterMs = performance.now() - filterStart;
  }
  function activeFilterCount() {
    const f = state.filters;
    return ['q', 'type', 'category', 'tag', 'pack', 'license', 'duration', 'quality', 'quick'].filter((key) => f[key] && (key !== 'type' || f.type !== 'All')).length;
  }
  function thumbnailFor(item) { return item.thumbnail || (item.kind === 'image' ? item.path : ''); }
  function renderThumb(item) {
    const thumb = document.createElement('div');
    thumb.className = 'sp-assets-thumb';
    thumb.style.cssText = 'position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:6px;background:rgba(255,255,255,.055);width:100%;height:54px;color:var(--ui-ink-3);font:11px var(--ui-mono)';
    const src = thumbnailFor(item);
    if (src) {
      const img = document.createElement('img');
      img.src = src; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover';
      thumb.append(img);
    } else if (item.waveform?.length) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', `0 0 ${item.waveform.length} 32`); svg.setAttribute('preserveAspectRatio', 'none');
      svg.style.cssText = 'width:100%;height:34px;padding:6px 10px;box-sizing:border-box';
      item.waveform.forEach((peak, i) => {
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        const h = Math.max(1, Math.round(Math.min(1, Number(peak) || 0) * 28));
        rect.setAttribute('x', String(i)); rect.setAttribute('y', String((32 - h) / 2)); rect.setAttribute('width', '0.72'); rect.setAttribute('height', String(h)); rect.setAttribute('rx', '0.2'); rect.setAttribute('fill', 'currentColor'); svg.append(rect);
      });
      thumb.append(svg);
    } else {
      const label = item.type === 'Audio' || item.type === 'Music' ? 'AUDIO' : item.type.toUpperCase();
      thumb.textContent = label.length > 10 ? label.slice(0, 10) : label;
    }
    return thumb;
  }
  function makeCard(item, index, cols, rowIndex) {
    const card = document.createElement('article');
    card.className = 'sp-assets-card'; card.dataset.assetId = item.id; card.dataset.assetIndex = String(index); card.tabIndex = 0; card.draggable = true;
    card.style.cssText = state.view === 'list'
      ? `position:relative;min-width:0;height:${LIST_H - 4}px;display:grid;grid-template-columns:54px minmax(0,1fr) auto;align-items:center;gap:8px;padding:5px 7px;border-bottom:1px solid rgba(255,255,255,.07);box-sizing:border-box`
      : 'position:relative;min-width:0;height:100%;display:flex;flex-direction:column;gap:4px;padding:5px;border:1px solid rgba(255,255,255,.08);border-radius:7px;box-sizing:border-box';
    const thumb = renderThumb(item);
    if (state.view === 'list') { thumb.style.width = '54px'; thumb.style.height = '44px'; card.append(thumb); }
    else card.append(thumb);
    const text = document.createElement('div');
    text.style.cssText = 'min-width:0;overflow:hidden;flex:1';
    const title = document.createElement('div'); title.className = 'sp-assets-name'; title.textContent = item.name; title.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px;line-height:1.25';
    const detail = document.createElement('div'); detail.className = 'sp-assets-detail';
    const specs = [item.type, item.width && item.height ? `${item.width}×${item.height}` : '', formatTime(item.duration), prettyBytes(item.sizeBytes)].filter(Boolean);
    detail.textContent = specs.join(' · '); detail.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px;opacity:.68;line-height:1.25';
    const source = document.createElement('div'); source.className = 'sp-assets-source'; source.textContent = `${item.pack} · ${item.license}`; source.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:9px;opacity:.56;line-height:1.25';
    text.append(title, detail, source);
    const actions = document.createElement('div'); actions.className = 'sp-assets-actions'; actions.style.cssText = 'display:flex;align-items:center;gap:3px;flex:0 0 auto';
    const fav = document.createElement('button'); fav.type = 'button'; fav.dataset.assetAction = 'favorite'; fav.title = 'Favorite'; fav.setAttribute('aria-label', 'Favorite'); fav.textContent = state.favorites.has(item.id) ? '★' : '☆'; fav.className = 'k-ib sm';
    const add = document.createElement('button'); add.type = 'button'; add.dataset.assetAction = 'add'; add.title = 'Add to timeline'; add.setAttribute('aria-label', 'Add to timeline'); add.textContent = '+'; add.className = 'k-ib sm';
    actions.append(fav, add);
    if (state.view === 'list') { card.append(text, actions); }
    else { card.append(text, actions); }
    return card;
  }
  function renderWindow() {
    if (!state.list || !state.scroll) return;
    if (!state.loaded && !state.testItems) { state.list.replaceChildren(); return; }
    const total = state.filtered.length;
    if (!total) {
      state.list.replaceChildren(); state.list.style.height = 'min(160px,100%)';
      const empty = document.createElement('div'); empty.className = 'sp-assets-empty-message';
      empty.style.cssText = 'padding:24px 12px;text-align:center;font-size:11px;opacity:.7';
      const hasTypeItems = !state.filters.type || state.filters.type === 'All' || state.items.some((item) => item.type === state.filters.type);
      empty.textContent = activeFilterCount() && hasTypeItems ? 'No assets match these filters. Clear filters to see the library.' : `No ${state.filters.type && state.filters.type !== 'All' ? state.filters.type.toLowerCase() : 'bundled'} assets of this type yet.`;
      state.list.append(empty); return;
    }
    const width = Math.max(1, state.scroll.clientWidth || 240);
    const cols = state.view === 'list' ? 1 : Math.max(1, Math.min(4, Math.floor((width + 8) / 116)));
    const rowH = state.view === 'list' ? LIST_H : CARD_H;
    const rows = Math.ceil(total / cols);
    const viewportH = Math.max(100, state.scroll.clientHeight || 300);
    const startRow = Math.max(0, Math.floor(state.scroll.scrollTop / rowH) - BUFFER_ROWS);
    const endRow = Math.min(rows, startRow + Math.ceil(viewportH / rowH) + BUFFER_ROWS * 2 + 1);
    const frag = document.createDocumentFragment();
    for (let rowIndex = startRow; rowIndex < endRow; rowIndex++) {
      const row = document.createElement('div');
      row.className = 'sp-assets-virtual-row';
      row.style.cssText = `position:absolute;left:0;right:0;top:${rowIndex * rowH}px;height:${rowH}px;display:${state.view === 'list' ? 'block' : 'grid'};grid-template-columns:repeat(${cols},minmax(0,1fr));gap:6px;box-sizing:border-box`;
      const begin = rowIndex * cols, end = Math.min(total, begin + cols);
      for (let i = begin; i < end; i++) row.append(makeCard(state.filtered[i], i, cols, rowIndex));
      frag.append(row);
    }
    state.list.replaceChildren(frag);
    state.list.style.height = `${Math.max(viewportH, rows * rowH)}px`;
    state.list.dataset.domCount = String(state.list.querySelectorAll('.sp-assets-card').length);
    state.list.dataset.total = String(total);
  }

  function stopHoverVideo() {
    clearTimeout(state.videoTimer);
    if (state.hoverVideo) { state.hoverVideo.pause(); state.hoverVideo.removeAttribute('src'); state.hoverVideo.load(); state.hoverVideo.remove(); state.hoverVideo = null; }
    if (state.videoHost?.isConnected && state.videoAsset) state.videoHost.replaceWith(renderThumb(state.videoAsset));
    state.videoHost = null; state.videoAsset = null;
  }
  function stopPreview() {
    stopHoverVideo();
    if (state.audio) { state.audio.pause(); state.audio.removeAttribute('src'); state.audio.load(); }
    if (state.video) { state.video.pause(); state.video.removeAttribute('src'); state.video.load(); state.video.remove(); state.video = null; }
    state.popup?.remove(); state.popup = null;
  }
  function hoverPreview(item, card) {
    if (item.kind !== 'video') return;
    stopHoverVideo();
    const thumb = card.querySelector('.sp-assets-thumb'); if (!thumb) return;
    const video = document.createElement('video'); state.hoverVideo = video; state.videoHost = thumb; state.videoAsset = item;
    video.muted = true; video.loop = false; video.playsInline = true; video.preload = 'none';
    video.dataset.hoverPreview = '1'; video.src = item.path; video.style.cssText = 'width:100%;height:100%;object-fit:cover'; thumb.replaceChildren(video);
    video.play().catch(() => {});
    state.videoTimer = setTimeout(stopHoverVideo, 2400);
  }
  function openPreview(item) {
    stopPreview();
    const dialog = document.createElement('dialog'); dialog.className = 'sp-assets-preview';
    dialog.style.cssText = 'width:min(520px,calc(100vw - 32px));max-height:75vh;padding:12px;border:1px solid rgba(255,255,255,.16);border-radius:10px;background:#171717;color:#f5f5f5;box-shadow:0 12px 48px rgba(0,0,0,.6)';
    const head = document.createElement('div'); head.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:10px';
    const title = document.createElement('strong'); title.textContent = item.name; title.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px';
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close'; close.title = 'Close'; close.setAttribute('aria-label', 'Close'); close.className = 'k-ib sm'; close.onclick = stopPreview;
    head.append(title, close); dialog.append(head);
    const meta = document.createElement('div'); meta.textContent = `${item.type} · ${item.category} · ${item.pack} · ${item.license}`; meta.style.cssText = 'font-size:10px;opacity:.68;margin-bottom:8px'; dialog.append(meta);
    if (item.kind === 'audio') {
      if (!state.audio) { state.audio = new Audio(); state.audio.preload = 'none'; state.audio.controls = true; }
      state.audio.src = item.path; state.audio.controls = true; state.audio.style.cssText = 'width:100%'; dialog.append(state.audio); state.audio.play().catch(() => {});
    } else if (item.kind === 'image') {
      const image = document.createElement('img'); image.src = item.path; image.alt = item.name; image.decoding = 'async'; image.style.cssText = 'display:block;max-width:100%;max-height:55vh;margin:auto;object-fit:contain;background:repeating-conic-gradient(#282828 0 25%,#1c1c1c 0 50%) 0/16px 16px'; dialog.append(image);
    } else if (item.kind === 'video') {
      const video = document.createElement('video'); state.video = video; video.src = item.path; video.controls = true; video.preload = 'metadata'; video.playsInline = true; video.style.cssText = 'display:block;max-width:100%;max-height:55vh;margin:auto'; dialog.append(video); video.play().catch(() => {});
    } else {
      const text = document.createElement('div'); text.textContent = 'Preview is not available for this file type.'; dialog.append(text);
    }
    const footer = document.createElement('div'); footer.style.cssText = 'display:flex;justify-content:flex-end;margin-top:10px';
    const add = document.createElement('button'); add.type = 'button'; add.textContent = 'Add to timeline'; add.title = 'Add to timeline'; add.onclick = async () => { await addToTimeline(item, add); }; footer.append(add); dialog.append(footer);
    dialog.addEventListener('click', (event) => { if (event.target === dialog) stopPreview(); });
    dialog.addEventListener('close', stopPreview);
    document.body.append(dialog); state.popup = dialog;
    try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
  }

  async function importOriginal(item) {
    const api = window.__spAi;
    if (!api || typeof api.aa !== 'function' || typeof api.Os !== 'function') throw new Error('The editor media import API is unavailable.');
    const cached = mediaFor(item); if (cached) return cached;
    const response = await fetch(item.path, { cache: 'force-cache' });
    if (!response.ok) throw new Error(`Asset fetch failed (${response.status})`);
    const blob = await response.blob();
    const ext = item.path.split('.').pop().toLowerCase();
    const mime = blob.type || ({ ogg: 'audio/ogg', mp3: 'audio/mpeg', wav: 'audio/wav', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', webm: 'video/webm', mp4: 'video/mp4' }[ext] || 'application/octet-stream');
    const file = new File([blob], decodeURIComponent(item.path.split('/').pop()), { type: mime });
    const media = await api.aa(file);
    if (!media) throw new Error('The editor could not create a media item from the original file.');
    try { Object.defineProperty(media, '_spAssetPath', { value: item.path, configurable: true }); } catch {}
    api.Os(media);
    state.mediaByPath.set(item.path, media);
    return media;
  }
  function findComposition(api) {
    const project = api?.project;
    if (!project) return null;
    for (const action of project.actions || []) {
      if (action.kind !== 'spawn' || action.disabled || typeof api.en !== 'function') continue;
      const comp = api.en(project, action);
      if (Array.isArray(comp?.clips)) return { comp, action };
    }
    if (Array.isArray(project.clips)) return { comp: project, action: null };
    const comps = project.compositions;
    if (Array.isArray(comps)) { const comp = comps.find((x) => Array.isArray(x?.clips)); if (comp) return { comp, action: null }; }
    if (comps && typeof comps === 'object') { const comp = Object.values(comps).find((x) => Array.isArray(x?.clips)); if (comp) return { comp, action: null }; }
    return null;
  }
  function makeTimelineClip(api, comp, media, item, start) {
    const duration = Math.max(0.05, Number(media.duration || item.duration) || (item.kind === 'image' ? 3 : 1));
    const id = typeof api.ht === 'function' ? api.ht() : `asset-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const clip = {
      id, mediaId: media.id, kind: media.kind === 'recording' ? 'video' : media.kind, track: 0,
      start: Math.max(0, Number(start) || 0), duration, offset: 0, title: item.name,
      theme: 'dark', customColor: item.type === 'VFX' ? '#a78bfa' : '#60a5fa', w: 0, h: 0, rotation: 0, dip: 70,
      muted: false, volume: item.kind === 'audio' ? 1 : undefined,
      _spAssetLibrary: true, _spAssetId: item.id,
    };
    if (item.kind === 'audio') {
      clip.track = Math.max(1, Number(comp.audioTracks) || 1);
      comp.audioTracks = clip.track + 1;
      comp.tracks = Math.max(Number(comp.tracks) || 0, comp.audioTracks + 1);
    } else {
      clip.track = Math.max(0, Number(comp.videoTracks) || 0);
      comp.videoTracks = clip.track + 1;
      comp.tracks = Math.max(Number(comp.tracks) || 0, comp.videoTracks);
    }
    comp.clips.push(clip);
    return clip;
  }
  async function addToTimeline(item, button, requestedTime) {
    const api = window.__spAi;
    if (!api?.project) { setStatus('Open an editor project before adding assets.'); return false; }
    const oldText = button?.textContent;
    if (button) { button.disabled = true; button.textContent = 'Adding…'; }
    try {
      const media = await importOriginal(item);
      const target = findComposition(api);
      if (!target) {
        setStatus(`${item.name} was imported to the Media pool; this project has no timeline composition to add it to.`);
        return false;
      }
      const projectTime = Number.isFinite(Number(requestedTime)) ? Number(requestedTime) : (Number(api.state?.currentTime) || 0);
      const localTime = Math.max(0, projectTime - Number(target.action?.start || 0));
      const clip = makeTimelineClip(api, target.comp, media, item, localTime);
      if (typeof api.Ds === 'function') api.Ds(target.comp);
      if (typeof api.jr === 'function') api.jr(projectTime);
      if (typeof api.Cl === 'function') api.Cl();
      setStatus(`Added “${item.name}” to the timeline at ${formatTime(projectTime) || '0.0s'}. Original file retained.`);
      if (button) button.textContent = 'Added';
      return clip;
    } catch (error) {
      setStatus(`Could not add ${item.name}: ${error?.message || error}`);
      return false;
    } finally {
      if (button) setTimeout(() => { button.disabled = false; button.textContent = oldText || '+'; }, 900);
    }
  }

  function clearFilters() {
    state.filters = { q: '', type: 'All', category: '', tag: '', pack: '', license: '', duration: '', quality: '', quick: '' };
    state.tile?.querySelectorAll('[data-filter]').forEach((el) => { if (el.tagName === 'SELECT') el.value = ''; });
    const search = state.tile?.querySelector('[data-search]'); if (search) search.value = '';
    state.top = 0; if (state.scroll) state.scroll.scrollTop = 0;
    savePrefs(); buildFilterOptions(); updateTypeButtons(); updateQuickButtons(); updateFiltered();
  }
  function updateTypeButtons() {
    state.tile?.querySelectorAll('[data-type]').forEach((button) => {
      const selected = button.dataset.type === (state.filters.type || 'All');
      button.setAttribute('aria-pressed', String(selected)); button.classList.toggle('is-active', selected);
    });
  }
  function updateQuickButtons() {
    state.tile?.querySelectorAll('[data-quick]').forEach((button) => {
      const selected = button.dataset.quick === (state.filters.quick || '');
      button.setAttribute('aria-pressed', String(selected)); button.classList.toggle('is-active', selected);
    });
  }
  function syncFilterButton() {
    const button = state.tile?.querySelector('[data-filter-toggle]');
    if (button) button.textContent = activeFilterCount() ? `Filter · ${activeFilterCount()}` : 'Filter';
    const clear = state.tile?.querySelector('[data-clear]');
    if (clear) clear.hidden = activeFilterCount() === 0 && !state.filters.q;
  }
  function bindActiveListeners() {
    state.activeAbort?.abort();
    const controller = new AbortController(); state.activeAbort = controller;
    const signal = controller.signal;
    state.scroll.addEventListener('scroll', () => {
      state.top = state.scroll.scrollTop; savePrefs();
      clearTimeout(state.scrollTimer); state.scrollTimer = setTimeout(renderWindow, 45);
    }, { passive: true, signal });
    state.panel.addEventListener('input', (event) => {
      const target = event.target;
      if (target.matches('[data-search]')) {
        state.filters.q = target.value; state.top = 0; state.scroll.scrollTop = 0; savePrefs();
        clearTimeout(state.searchTimer); state.searchTimer = setTimeout(updateFiltered, DEBOUNCE_MS);
      }
    }, { signal });
    state.panel.addEventListener('change', (event) => {
      const target = event.target;
      if (target.matches('[data-sort]')) {
        state.sort = target.value; state.top = 0; state.scroll.scrollTop = 0; savePrefs(); updateFiltered(); return;
      }
      if (!target.matches('[data-filter]')) return;
      state.filters[target.dataset.filter] = target.value; state.top = 0; state.scroll.scrollTop = 0; savePrefs(); updateFiltered(); syncFilterButton();
    }, { signal });
    state.panel.addEventListener('click', async (event) => {
      const action = event.target.closest('[data-asset-action]');
      const card = event.target.closest('[data-asset-id]');
      if (action && card) {
        event.stopPropagation(); const item = state.items.find((x) => x.id === card.dataset.assetId); if (!item) return;
        if (action.dataset.assetAction === 'favorite') {
          state.favorites.has(item.id) ? state.favorites.delete(item.id) : state.favorites.add(item.id); saveFavorites(); updateFiltered();
        } else if (action.dataset.assetAction === 'add') await addToTimeline(item, action);
        return;
      }
      if (event.target.closest('[data-filter-toggle]')) {
        state.filterMenu.hidden = !state.filterMenu.hidden;
        event.target.closest('[data-filter-toggle]').setAttribute('aria-expanded', String(!state.filterMenu.hidden));
      } else if (event.target.closest('[data-clear]')) clearFilters();
      else if (event.target.closest('[data-view]')) {
        state.view = event.target.closest('[data-view]').dataset.view; state.top = 0; state.scroll.scrollTop = 0; savePrefs(); updateViewButtons(); renderWindow();
      } else if (event.target.closest('[data-type]')) {
        state.filters.type = event.target.closest('[data-type]').dataset.type; state.top = 0; state.scroll.scrollTop = 0; savePrefs(); updateTypeButtons(); updateFiltered(); syncFilterButton();
      } else if (event.target.closest('[data-quick]')) {
        const value = event.target.closest('[data-quick]').dataset.quick;
        state.filters.quick = state.filters.quick === value ? '' : value;
        state.top = 0; state.scroll.scrollTop = 0; savePrefs(); updateQuickButtons(); updateFiltered(); syncFilterButton();
      } else if (card && !event.target.closest('button')) {
        const item = state.items.find((x) => x.id === card.dataset.assetId); if (item) openPreview(item);
      }
    }, { signal });
    state.panel.addEventListener('dblclick', (event) => {
      const card = event.target.closest('[data-asset-id]'); if (!card || event.target.closest('button')) return;
      const item = state.items.find((x) => x.id === card.dataset.assetId); if (item) void addToTimeline(item, card.querySelector('[data-asset-action="add"]'));
    }, { signal });
    state.panel.addEventListener('pointerover', (event) => {
      const card = event.target.closest('[data-asset-id]'); if (!card || card.contains(event.relatedTarget)) return;
      const item = state.items.find((x) => x.id === card.dataset.assetId); if (item) hoverPreview(item, card);
    }, { signal });
    state.panel.addEventListener('pointerout', (event) => {
      const card = event.target.closest('[data-asset-id]'); if (card && !card.contains(event.relatedTarget)) stopHoverVideo();
    }, { signal });
    state.panel.addEventListener('dragstart', (event) => {
      const card = event.target.closest('[data-asset-id]'); if (!card) return;
      const item = state.items.find((x) => x.id === card.dataset.assetId); if (!item) return;
      event.dataTransfer?.setData('application/x-screenplay-asset', item.id);
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
    }, { signal });
    const timeline = document.querySelector('[data-timeline-scroll]');
    if (timeline) {
      timeline.addEventListener('dragover', (event) => { if (event.dataTransfer?.types.includes('application/x-screenplay-asset')) event.preventDefault(); }, { signal });
      timeline.addEventListener('drop', (event) => {
        const id = event.dataTransfer?.getData('application/x-screenplay-asset'); if (!id) return;
        event.preventDefault(); event.stopPropagation();
        const item = state.items.find((x) => x.id === id); if (!item) return;
        const axis = window.__spAxis; const rect = timeline.getBoundingClientRect();
        const x = event.clientX - rect.left + timeline.scrollLeft;
        const time = typeof axis?.timeAt === 'function' ? axis.timeAt(x) : Number(window.__spAi?.state?.currentTime) || 0;
        void addToTimeline(item, null, Math.max(0, Number(time) || 0));
      }, { signal });
    }
  }
  function updateViewButtons() {
    state.tile?.querySelectorAll('[data-view]').forEach((button) => {
      const selected = button.dataset.view === state.view; button.setAttribute('aria-pressed', String(selected));
    });
  }

  function activate() {
    if (!state.panel || !state.open) return;
    if (!state.activeAbort) bindActiveListeners();
    void loadCatalog();
    if (state.loaded) { buildFilterOptions(); updateFiltered(); }
    state.scroll.scrollTop = state.top;
  }
  function collapse() {
    state.open = false; state.tile.querySelector('[data-assets-toggle]').setAttribute('aria-expanded', 'false');
    state.tile.querySelector('[data-assets-toggle] .press-body').textContent = '›';
    state.panel.hidden = true; state.activeAbort?.abort(); state.activeAbort = null;
    state.loadGeneration++; state.loadController?.abort(); state.loadController = null;
    clearTimeout(state.searchTimer); clearTimeout(state.scrollTimer); stopPreview();
    state.list.replaceChildren(); state.items = []; state.filtered = []; state.loaded = false; state.loading = false; state.mediaByPath.clear();
    if (state.count) state.count.textContent = '';
    if (state.headerCount) state.headerCount.textContent = state.totalCount.toLocaleString();
    savePrefs();
  }
  function expand() {
    state.open = true; state.tile.querySelector('[data-assets-toggle]').setAttribute('aria-expanded', 'true');
    state.tile.querySelector('[data-assets-toggle] .press-body').textContent = '⌄';
    state.panel.hidden = false; state.count.textContent = ''; state.headerCount.textContent = state.loaded ? String(state.items.length) : String(state.totalCount || '…');
    savePrefs(); activate();
  }

  function addStyles() {
    if (document.getElementById('sp-assets-style')) return;
    const style = document.createElement('style'); style.id = 'sp-assets-style';
    style.textContent = `
      .sp-assets-tile{display:flex!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important;align-self:stretch}
      .sp-assets-tile>.k-sec-h{flex:0 0 auto}
      .sp-assets-tile [data-assets-panel]{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;padding:6px!important;gap:5px!important}
      .sp-assets-toolbar{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:4px;align-items:center;flex:0 0 auto}
      .sp-assets-toolbar input{min-width:0;width:100%;height:26px;box-sizing:border-box;font-size:11px;padding:3px 7px}
      .sp-assets-toolbar button,.sp-assets-typebar button,.sp-assets-quickbar button{font-size:10px;min-height:24px;padding:2px 6px}
      .sp-assets-typebar,.sp-assets-quickbar{display:flex;gap:3px;overflow-x:auto;flex:0 0 auto;scrollbar-width:none}
      .sp-assets-typebar button.is-active,.sp-assets-quickbar button.is-active{border-color:rgba(180,145,255,.75);background:rgba(130,90,220,.2)}
      .sp-assets-filter-menu{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:6px;border:1px solid rgba(255,255,255,.1);border-radius:6px;background:rgba(255,255,255,.035);flex:0 0 auto}
      .sp-assets-filter-menu[hidden]{display:none!important}
      .sp-assets-filter-menu select{min-width:0;width:100%;height:25px;font-size:10px}
      .sp-assets-toolbar select{height:26px;min-width:82px;max-width:112px;font-size:10px}
      .sp-assets-scroll{position:relative;overflow:auto;flex:1 1 0;min-height:120px;border:1px solid rgba(255,255,255,.09);border-radius:6px;overscroll-behavior:contain;scrollbar-gutter:stable}
      .sp-assets-list{position:relative;min-width:0}
      .sp-assets-card{cursor:pointer;min-width:0;background:rgba(255,255,255,.018);transition:background .12s ease}
      .sp-assets-card:hover,.sp-assets-card:focus-visible{background:rgba(255,255,255,.075);outline:1px solid rgba(255,255,255,.12)}
      .sp-assets-card button{font-size:10px;line-height:1}
      .sp-assets-status,.sp-assets-count{font-size:9px;line-height:1.2;opacity:.68;flex:0 0 auto}
      .sp-assets-status:empty{display:none}
      .sp-assets-empty-message{max-width:240px;margin:auto}
      .sp-assets-preview::backdrop{background:rgba(0,0,0,.65)}
      @media(max-height:600px){.sp-assets-scroll{min-height:100px}}
    `;
    document.head.append(style);
  }
  function buildPanel() {
    addStyles();
    const tile = document.createElement('section'); tile.className = 'k-tile ml-sec sp-assets-tile'; tile.dataset.spAssetsPanel = '1';
    tile.innerHTML = `
      <div class="k-sec-h">
        <button type="button" class="k-ib sm" title="Assets" aria-label="Assets" aria-expanded="${String(state.open)}" data-assets-toggle><span class="press-body">${state.open ? '⌄' : '›'}</span></button>
        <span class="k-h3 ml-h3">Assets</span><span data-assets-count class="meta">${state.open ? 'Loading…' : 'Collapsed'}</span>
      </div>
      <div data-assets-panel ${state.open ? '' : 'hidden'}>
        <div class="sp-assets-typebar" role="group" aria-label="Asset type">
          ${['All', 'Audio', 'VFX', 'Music', 'Image', 'Video'].map((type) => `<button type="button" data-type="${type}" aria-pressed="${String((state.filters.type || 'All') === type)}" class="${(state.filters.type || 'All') === type ? 'is-active' : ''}" title="${type}">${type}</button>`).join('')}
        </div>
        <div class="sp-assets-toolbar">
          <input type="search" data-search placeholder="Search assets" aria-label="Search assets" value="${escapeHtml(state.filters.q || '')}" title="Search">
          <button type="button" data-filter-toggle aria-expanded="false" title="Filter">Filter</button>
          <button type="button" data-view="grid" title="Grid view" aria-label="Grid view" aria-pressed="${String(state.view === 'grid')}">▦</button>
          <button type="button" data-view="list" title="List view" aria-label="List view" aria-pressed="${String(state.view === 'list')}">☷</button>
          <select data-sort aria-label="Sort assets" title="Sort" style="grid-column:1/-1;justify-self:end">
            <option value="name">Name</option><option value="date">Date added</option><option value="duration">Duration</option><option value="size">Size</option>
          </select>
        </div>
        <div class="sp-assets-filter-menu" data-filter-menu hidden>
          <select data-filter="category" aria-label="Category or tag"><option value="">All categories / tags</option></select>
          <select data-filter="pack" aria-label="Pack"><option value="">All packs</option></select>
          <select data-filter="license" aria-label="License"><option value="">All licenses</option></select>
          <select data-filter="duration" aria-label="Duration"><option value="">Any duration</option><option value="unknown">Unknown</option><option value="lt1">Under 1s</option><option value="1to3">1–3s</option><option value="3to10">3–10s</option><option value="gt10">Over 10s</option></select>
          <select data-filter="quality" aria-label="Quality"><option value="">Any quality</option><option value="4k">4K</option><option value="1080p">1080p and up</option><option value="720p">720p</option><option value="below">Below 720p</option></select>
          <select data-filter="tag" aria-label="Tag"><option value="">All tags</option></select>
        </div>
        <div class="sp-assets-quickbar" role="group" aria-label="Quick filters">
          <button type="button" data-quick="used" aria-pressed="false" title="Used in this project">Used in this project</button>
          <button type="button" data-quick="unused" aria-pressed="false" title="Unused">Unused</button>
          <button type="button" data-quick="favorites" aria-pressed="false" title="Favorites">Favorites</button>
          <button type="button" data-clear hidden title="Clear filters">Clear filters</button>
        </div>
        <div data-assets-status class="sp-assets-status" role="status" aria-live="polite"></div>
        <div data-assets-count-list class="sp-assets-count"></div>
        <div data-assets-scroll class="sp-assets-scroll"><div data-assets-list class="sp-assets-list"></div></div>
      </div>`;
    state.tile = tile; state.panel = tile.querySelector('[data-assets-panel]'); state.list = tile.querySelector('[data-assets-list]');
    state.scroll = tile.querySelector('[data-assets-scroll]'); state.count = tile.querySelector('[data-assets-count-list]');
    state.status = tile.querySelector('[data-assets-status]'); state.filterMenu = tile.querySelector('[data-filter-menu]');
    state.headerCount = tile.querySelector('[data-assets-count]');
    const sort = tile.querySelector('[data-sort]'); sort.value = state.sort;
    tile.querySelector('[data-assets-toggle]').addEventListener('click', () => { if (state.open) collapse(); else expand(); });
    updateTypeButtons(); updateQuickButtons(); updateViewButtons();
    if (state.open) { bindActiveListeners(); void loadCatalog(); }
    return tile;
  }
  function ensurePanel() {
    const title = [...document.querySelectorAll('.k-h3')].find((el) => el.childNodes.length && el.textContent.trim() === 'Power Bin');
    const powerTile = title?.closest('.k-tile'); if (!powerTile) return false;
    const parent = powerTile.parentElement; if (!parent) return false;
    let tile = parent.querySelector(':scope > [data-sp-assets-panel]');
    if (!tile) { tile = buildPanel(); parent.insertBefore(tile, powerTile.nextSibling); }
    state.tile = tile;
    const assetsPanel = tile.querySelector('[data-assets-panel]');
    if (assetsPanel && state.panel !== assetsPanel) {
      state.panel = assetsPanel; state.list = tile.querySelector('[data-assets-list]'); state.scroll = tile.querySelector('[data-assets-scroll]');
      state.count = tile.querySelector('[data-assets-count-list]'); state.headerCount = tile.querySelector('[data-assets-count]'); state.status = tile.querySelector('[data-assets-status]'); state.filterMenu = tile.querySelector('[data-filter-menu]');
      if (state.open) activate();
    }
    // The left media column is a definite-height grid; the library occupies its remaining row.
    if (parent instanceof HTMLElement) parent.style.gridTemplateRows = 'auto auto minmax(0,1fr)';
    return true;
  }
  function observeForReinjection() {
    const root = document.getElementById('app') || document.body;
    if (state.observerRoot === root && state.observer) return;
    state.observer?.disconnect(); state.observerRoot = root;
    state.observer = new MutationObserver(() => {
      if (state.tile?.isConnected) return;
      requestAnimationFrame(() => { if (!state.tile?.isConnected) ensurePanel(); });
    });
    state.observer.observe(root, { childList: true, subtree: true });
  }

  async function makeSyntheticItems(count) {
    const n = Math.max(0, Math.min(20000, Number(count) || 0));
    const entries = [];
    for (let i = 0; i < n; i++) {
      entries.push({
        file: `test/synthetic-${String(i).padStart(5, '0')}.ogg`, pack: i % 2 ? 'synthetic-one' : 'synthetic-two',
        packName: i % 2 ? 'Synthetic Pack One' : 'Synthetic Pack Two', duration: (i % 150) / 10 + 0.1,
        sizeBytes: 4096 + i, license: 'CC0 1.0', tags: [i % 3 ? 'whoosh' : 'impact', `tag-${i % 11}`], waveform: [0.1, 0.4, 0.8, 0.3, 0.6, 0.2],
        dateAdded: Date.UTC(2026, 0, 1) + i * 1000,
      });
      if ((i + 1) % PARSE_CHUNK === 0) await yieldToUi();
    }
    return (await parseCatalog({ generated: new Date().toISOString(), categories: { synthetic: entries } }, { assets: [] })).filter((item) => item.id.startsWith('sfx:'));
  }
  function testHooks() {
    if (new URLSearchParams(location.search).get('spAssetsTest') !== '1') return;
    window.__SPAssetsTest = {
      async setSize(count) {
        state.loadGeneration++; state.loadController?.abort(); state.loadController = null; state.loading = false;
        const generation = state.loadGeneration;
        state.open = true; if (state.panel) state.panel.hidden = false;
        state.tile?.querySelector('[data-assets-toggle]')?.setAttribute('aria-expanded', 'true');
        state.testSize = Math.max(0, Math.min(20000, Number(count) || 0)); state.loaded = false;
        const items = await makeSyntheticItems(state.testSize);
        if (generation !== state.loadGeneration) return this.metrics();
        state.items = items; state.loaded = true;
        state.filters = { q: '', type: 'All', category: '', tag: '', pack: '', license: '', duration: '', quality: '', quick: '' };
        state.top = 0; if (state.scroll) state.scroll.scrollTop = 0;
        updateTypeButtons(); updateQuickButtons(); buildFilterOptions(); updateFiltered();
        return this.metrics();
      },
      restore() { state.testSize = null; state.loadGeneration++; state.loadController?.abort(); state.loadController = null; state.loading = false; state.items = []; state.filtered = []; state.loaded = false; loadCatalog(); },
      metrics() { return { total: state.items.length, matches: state.filtered.length, itemNodes: state.list?.querySelectorAll('.sp-assets-card').length || 0, subtreeNodes: state.tile?.querySelectorAll('*').length || 0, scrollTop: state.scroll?.scrollTop || 0, filterMs: state.lastFilterMs, rowCount: state.list?.children.length || 0 }; },
      setFilters(filters = {}) { Object.assign(state.filters, filters); updateFiltered(); return this.metrics(); },
      clear: clearFilters,
    };
  }

  function boot() {
    if (!ensurePanel()) {
      const root = document.getElementById('app') || document.body;
      const waiter = new MutationObserver(() => { if (ensurePanel()) waiter.disconnect(); });
      waiter.observe(root, { childList: true, subtree: true });
    }
    observeForReinjection(); testHooks();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
