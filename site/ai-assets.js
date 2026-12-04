(() => {
  'use strict';
  const STORAGE = 'stageos.assets.filters.v1';
  const ROW_H = 68;
  const VISIBLE = 12;
  const state = { open: false, loaded: false, loading: false, items: [], filters: readFilters(), favorites: readFavorites(), top: 0, audio: null, video: null, panel: null, list: null, count: null, timer: 0 };

  function readFilters() {
    try { return { ...JSON.parse(localStorage.getItem(STORAGE) || '{}') }; } catch { return {}; }
  }
  function readFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem('stageos.assets.favorites.v1') || '[]')); } catch { return new Set(); }
  }
  function save() { try { localStorage.setItem(STORAGE, JSON.stringify(state.filters)); } catch {} }
  function saveFavorites() { try { localStorage.setItem('stageos.assets.favorites.v1', JSON.stringify([...state.favorites])); } catch {} }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }

  async function loadCatalog() {
    if (state.loaded || state.loading) return;
    state.loading = true;
    renderList();
    try {
      const [sfxRes, vfxRes] = await Promise.all([
        fetch('/assets/sfx/manifest.json', { cache: 'force-cache' }),
        fetch('/assets/vfx/manifest.json', { cache: 'force-cache' })
      ]);
      if (!sfxRes.ok || !vfxRes.ok) throw new Error('Could not read asset manifests');
      const [sfx, vfx] = await Promise.all([sfxRes.json(), vfxRes.json()]);
      const items = [];
      for (const [category, entries] of Object.entries(sfx.categories || {})) {
        for (const entry of entries || []) {
          const path = String(entry.file || '');
          const name = path.split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
          const pack = entry.pack || path.split('/')[0], license = 'CC0 1.0';
          items.push({ id: `sfx:${path}`, name, path: `/assets/sfx/${path}`, type: 'Audio', category, pack, license, searchText: `${name} ${category} ${pack} ${license}`.toLowerCase(), duration: Number.isFinite(entry.duration) ? entry.duration : null, kind: 'audio' });
        }
      }
      for (const entry of vfx.assets || []) {
        const path = entry.file || '';
        const ext = path.split('.').pop().toLowerCase();
        const name = entry.name || path.split('/').pop(), category = entry.type || 'Overlay', pack = 'VFX Footage', license = entry.license || 'Unknown';
        items.push({ id: `vfx:${entry.id || path}`, name, path: `/assets/vfx/${path}`, type: ext === 'webm' || ext === 'mp4' ? 'Video' : 'Image', category, pack, license, searchText: `${name} ${category} ${pack} ${license}`.toLowerCase(), duration: Number.isFinite(entry.duration) ? entry.duration : null, kind: ext === 'webm' || ext === 'mp4' ? 'video' : 'image', licenseUrl: entry.licenseUrl || '', source: entry.source || '' });
      }
      state.items = items;
      state.loaded = true;
      fillFilters();
      renderList();
    } catch (err) {
      const msg = state.panel?.querySelector('[data-assets-status]');
      if (msg) msg.textContent = `Asset list unavailable: ${err.message}`;
    } finally { state.loading = false; }
  }

  function sortedOptions(key) { return [...new Set(state.items.map(x => x[key]).filter(Boolean))].sort(); }
  function fillSelect(select, key, allLabel) {
    if (!select) return;
    const current = state.filters[key] || '';
    select.replaceChildren(new Option(allLabel, ''), ...sortedOptions(key).map(v => new Option(v, v)));
    select.value = current;
  }
  function fillFilters() {
    if (!state.panel) return;
    for (const key of ['type', 'category', 'pack', 'license']) fillSelect(state.panel.querySelector(`[data-filter="${key}"]`), key, `All ${key}s`);
  }
  function durationMatch(item, filter) {
    if (!filter) return true;
    if (filter === 'unknown') return item.duration == null;
    if (item.duration == null) return false;
    if (filter === 'lt1') return item.duration < 1;
    if (filter === '1to3') return item.duration >= 1 && item.duration <= 3;
    return item.duration > 3;
  }
  function filtered() {
    const f = state.filters, q = (f.q || '').trim().toLowerCase();
    return state.items.filter(x => (!q || (x.searchText || `${x.name} ${x.category} ${x.pack} ${x.license}`.toLowerCase()).includes(q)) && (!f.type || x.type === f.type) && (!f.category || x.category === f.category) && (!f.pack || x.pack === f.pack) && (!f.license || x.license === f.license) && durationMatch(x, f.duration || '') && (!f.favorites || state.favorites.has(x.id)));
  }
  function card(item, index) {
    const row = document.createElement('div');
    row.className = 'sp-assets-row';
    row.style.cssText = `position:absolute;left:0;right:0;top:${index * ROW_H}px;height:${ROW_H - 4}px;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.08);box-sizing:border-box`;
    const name = document.createElement('div');
    name.style.cssText = 'min-width:0;overflow:hidden';
    name.innerHTML = `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px">${esc(item.name)}</div><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px;opacity:.65">${esc(item.category)} · ${esc(item.pack)} · ${esc(item.license)}${item.duration == null ? '' : ` · ${item.duration.toFixed(1)}s`}</div>`;
    const fav = document.createElement('button'); fav.type = 'button'; fav.textContent = state.favorites.has(item.id) ? '★' : '☆'; fav.title = 'Favorite'; fav.setAttribute('aria-label', 'Favorite'); fav.onclick = () => { state.favorites.has(item.id) ? state.favorites.delete(item.id) : state.favorites.add(item.id); saveFavorites(); renderList(); };
    const preview = document.createElement('button'); preview.type = 'button'; preview.textContent = 'Preview'; preview.onclick = () => previewItem(item);
    const use = document.createElement('button'); use.type = 'button'; use.textContent = 'Use'; use.title = 'Use'; use.onclick = () => importItem(item, use);
    row.append(name, fav, preview, use);
    if (item.kind === 'image') {
      const img = document.createElement('img'); img.loading = 'lazy'; img.alt = ''; img.src = item.path; img.style.cssText = 'width:40px;height:30px;object-fit:cover;border-radius:4px';
      name.prepend(img);
    }
    return row;
  }
  function renderList() {
    if (!state.list || !state.count) return;
    if (state.loading) { state.count.textContent = 'Loading catalog…'; state.list.replaceChildren(); return; }
    if (!state.loaded) { state.count.textContent = 'Expand to load the catalog'; state.list.replaceChildren(); return; }
    const rows = filtered(); state.count.textContent = `${rows.length.toLocaleString()} assets`;
    const height = Math.max(160, state.list.parentElement?.clientHeight || ROW_H * VISIBLE);
    const start = Math.max(0, Math.floor(state.top / ROW_H) - 3);
    const end = Math.min(rows.length, start + Math.ceil(height / ROW_H) + 7);
    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) frag.append(card(rows[i], i));
    state.list.replaceChildren(frag);
    state.list.firstElementChild?.parentElement?.style.setProperty('--sp-assets-total-height', `${rows.length * ROW_H}px`);
    state.list.style.height = `${Math.max(height, rows.length * ROW_H)}px`;
    state.list.dataset.domCount = String(state.list.childElementCount);
  }
  function stopPreview() {
    if (state.audio) { state.audio.pause(); state.audio.removeAttribute('src'); state.audio.load(); }
    if (state.video) { state.video.pause(); state.video.removeAttribute('src'); state.video.load(); state.video.remove(); state.video = null; }
    state.panel?.querySelector('[data-assets-preview]')?.replaceChildren();
  }
  async function previewItem(item) {
    stopPreview();
    const host = state.panel?.querySelector('[data-assets-preview]'); if (!host) return;
    if (item.kind === 'audio') {
      if (!state.audio) { state.audio = new Audio(); state.audio.preload = 'none'; }
      state.audio.src = item.path;
      try { await state.audio.play(); } catch {}
      return;
    }
    if (item.kind === 'image') {
      const img = document.createElement('img'); img.src = item.path; img.loading = 'lazy'; img.alt = item.name; img.style.cssText = 'max-width:100%;max-height:100px'; host.append(img); return;
    }
    const v = document.createElement('video'); state.video = v; v.src = item.path; v.controls = true; v.preload = 'none'; v.playsInline = true; v.style.cssText = 'max-width:100%;max-height:160px'; host.append(v); try { await v.play(); } catch {}
  }
  async function importItem(item, button) {
    button.disabled = true; button.textContent = 'Loading…';
    try {
      const response = await fetch(item.path, { cache: 'force-cache' }); if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const file = new File([blob], item.path.split('/').pop(), { type: blob.type || 'application/octet-stream' });
      const input = document.querySelector('input[type="file"][multiple]');
      if (!input) throw new Error('Editor import control is unavailable');
      const transfer = new DataTransfer(); transfer.items.add(file); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true }));
      button.textContent = 'Added'; setTimeout(() => { button.textContent = 'Use'; button.disabled = false; }, 1100);
    } catch (err) { button.textContent = 'Failed'; button.title = 'Use'; setTimeout(() => { button.textContent = 'Use'; button.disabled = false; }, 1500); }
  }

  function buildPanel() {
    const tile = document.createElement('section'); tile.className = 'k-tile ml-sec sp-assets-tile'; tile.dataset.spAssetsPanel = '1';
    tile.innerHTML = `<div class="k-sec-h"><button type="button" class="k-ib sm" aria-label="Assets" aria-expanded="false" data-assets-toggle><span class="press-body">›</span></button><span class="k-h3 ml-h3">Assets</span><span data-assets-count class="meta">Collapsed</span></div><div data-assets-panel hidden style="padding:8px;display:grid;gap:8px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px"><input data-filter="q" type="search" placeholder="Search assets" aria-label="Search assets" style="grid-column:1/-1"><select data-filter="type" aria-label="Type"><option value="">All types</option></select><select data-filter="category" aria-label="Category"><option value="">All categories</option></select><select data-filter="pack" aria-label="Pack"><option value="">All packs</option></select><select data-filter="license" aria-label="License"><option value="">All licenses</option></select><select data-filter="duration" aria-label="Duration"><option value="">Any duration</option><option value="unknown">Unknown</option><option value="lt1">Under 1s</option><option value="1to3">1–3s</option><option value="gt3">Over 3s</option></select><label style="font-size:11px"><input data-filter="favorites" type="checkbox"> Favorites</label></div><div data-assets-status style="font-size:11px;opacity:.7"></div><div data-assets-preview style="max-height:160px;overflow:hidden"></div><div data-assets-count-list style="font-size:11px;opacity:.7"></div><div data-assets-scroll style="height:360px;max-height:42vh;overflow:auto;position:relative;border:1px solid rgba(255,255,255,.1);border-radius:6px"><div data-assets-list style="position:relative;min-width:0"></div></div></div>`;
    const panel = tile.querySelector('[data-assets-panel]'); state.panel = panel; state.list = panel.querySelector('[data-assets-list]'); state.count = panel.querySelector('[data-assets-count-list]');
    const scroll = panel.querySelector('[data-assets-scroll]');
    scroll.addEventListener('scroll', () => { state.top = scroll.scrollTop; clearTimeout(state.timer); state.timer = setTimeout(renderList, 60); }, { passive: true });
    panel.querySelectorAll('[data-filter]').forEach(el => {
      const key = el.dataset.filter; const event = el.type === 'search' ? 'input' : 'change';
      if (key === 'favorites') el.checked = !!state.filters.favorites; else if (state.filters[key]) el.value = state.filters[key];
      el.addEventListener(event, () => { state.filters[key] = el.type === 'checkbox' ? el.checked : el.value; state.top = 0; scroll.scrollTop = 0; save(); if (state.loaded) fillFilters(); renderList(); });
    });
    tile.querySelector('[data-assets-toggle]').addEventListener('click', async ev => {
      state.open = !state.open; panel.hidden = !state.open; ev.currentTarget.setAttribute('aria-expanded', String(state.open)); tile.querySelector('[data-assets-count]').textContent = state.open ? (state.loaded ? `${state.items.length} assets` : 'Loading…') : 'Collapsed';
      if (state.open) { await loadCatalog(); renderList(); }
      else { stopPreview(); state.list?.replaceChildren(); state.top = 0; }
    });
    return tile;
  }
  function ensurePanel() {
    const title = [...document.querySelectorAll('.k-h3')].find(el => el.childNodes.length && el.textContent.trim() === 'Power Bin');
    const powerTile = title?.closest('.k-tile'); if (!powerTile) return;
    const parent = powerTile.parentElement; if (!parent || parent.querySelector(':scope > [data-sp-assets-panel]')) return;
    parent.insertBefore(buildPanel(), powerTile.nextSibling);
  }
  const observer = new MutationObserver(() => ensurePanel());
  function boot() {
    ensurePanel(); observer.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
