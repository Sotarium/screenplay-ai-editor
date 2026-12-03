const OPUS_BASE = 'https://api.opus.pro';

function getAuth(req) {
  const key = (req.headers['x-opus-key'] || process.env.OPUS_API_KEY || '').toString().trim();
  const orgId = (req.headers['x-opus-org-id'] || process.env.OPUS_ORG_ID || '').toString().trim();
  return { key, orgId };
}

function opusHeaders(key, orgId, extra = {}) {
  const h = { Authorization: `Bearer ${key}`, Accept: 'application/json', ...extra };
  if (orgId) h['x-opus-org-id'] = orgId;
  return h;
}

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  const fullUrl = new URL(req.url || '/', `https://${req.headers.host || 'localhost'}`);
  const urlPath = fullUrl.pathname;
  const { key, orgId } = getAuth(req);

  if (req.method === 'GET' && urlPath === '/api/opus/config') {
    return res.status(200).json({ hasServerKey: Boolean(process.env.OPUS_API_KEY), hasOrgId: Boolean(process.env.OPUS_ORG_ID) });
  }

  if (req.method === 'GET' && urlPath === '/api/opus/proxy') {
    const targetUrl = fullUrl.searchParams.get('url') || '';
    if (!/^https:\/\/([a-z0-9-]+\.)*(opus\.pro|googleapis\.com|cloudfront\.net)\//i.test(targetUrl)) {
      return res.status(400).json({ error: 'Invalid or disallowed Opus asset URL' });
    }
    const upstream = await fetch(targetUrl);
    if (!upstream.ok) return res.status(upstream.status).json({ error: `Asset fetch failed (${upstream.status})` });
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'video/mp4');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    return res.status(200).send(buf);
  }

  if (!key) return res.status(401).json({ error: 'Missing OpusClip API key' });

  if (req.method === 'POST' && urlPath === '/api/opus/upload') {
    const linkResp = await fetch(`${OPUS_BASE}/api/upload-links`, {
      method: 'POST',
      headers: opusHeaders(key, orgId, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ video: { usecase: 'LocalUpload' } }),
    });
    const linkData = await linkResp.json().catch(() => ({}));
    if (!linkResp.ok || !linkData.url) return res.status(linkResp.status || 502).json({ error: linkData.message || 'Upload link failed', details: linkData });

    const fileBuf = await readRaw(req);
    const mimeType = req.headers['content-type'] || 'video/mp4';
    const initResp = await fetch(linkData.url, { method: 'POST', headers: { 'x-goog-resumable': 'start', 'Content-Type': mimeType } });
    const sessionUri = initResp.headers.get('location') || linkData.url;
    const putResp = await fetch(sessionUri, { method: 'PUT', headers: { 'Content-Type': mimeType, 'Content-Length': String(fileBuf.length) }, body: fileBuf });
    if (!putResp.ok) return res.status(putResp.status).json({ error: `Upload failed (${putResp.status})` });
    return res.status(200).json({ ok: true, uploadId: linkData.uploadId, videoUrl: linkData.url });
  }

  if (req.method === 'POST' && urlPath === '/api/opus/projects') {
    const bodyBuf = await readRaw(req);
    const resp = await fetch(`${OPUS_BASE}/api/clip-projects`, {
      method: 'POST',
      headers: opusHeaders(key, orgId, { 'Content-Type': 'application/json' }),
      body: bodyBuf.toString('utf8'),
    });
    const data = await resp.json().catch(() => ({}));
    return res.status(resp.status).json(data);
  }

  if (req.method === 'GET' && urlPath.startsWith('/api/opus/projects/')) {
    const projectId = encodeURIComponent(urlPath.slice('/api/opus/projects/'.length));
    const [projResp, clipsResp] = await Promise.all([
      fetch(`${OPUS_BASE}/api/clip-projects/${projectId}`, { headers: opusHeaders(key, orgId) }),
      fetch(`${OPUS_BASE}/api/exportable-clips?q=findByProjectId&projectId=${projectId}`, { headers: opusHeaders(key, orgId) }),
    ]);
    const project = await projResp.json().catch(() => ({}));
    const clips = await clipsResp.json().catch(() => []);
    return res.status(200).json({ project, clips: Array.isArray(clips) ? clips : (clips.clips || clips.data || []) });
  }

  return res.status(404).json({ error: 'Unknown route' });
};
module.exports.config = { api: { bodyParser: false } };
