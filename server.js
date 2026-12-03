const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'site');
const OPUS_BASE = 'https://api.opus.pro';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
};

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function getOpusAuth(req) {
  const key = (req.headers['x-opus-key'] || process.env.OPUS_API_KEY || '').toString().trim();
  const orgId = (req.headers['x-opus-org-id'] || process.env.OPUS_ORG_ID || '').toString().trim();
  return { key, orgId };
}

function opusHeaders(key, orgId, extra = {}) {
  const h = { Authorization: `Bearer ${key}`, Accept: 'application/json', ...extra };
  if (orgId) h['x-opus-org-id'] = orgId;
  return h;
}

async function handleOpusApi(req, res, urlPath, fullUrl) {
  const { key, orgId } = getOpusAuth(req);

  if (req.method === 'GET' && urlPath === '/api/opus/config') {
    return sendJson(res, 200, {
      hasServerKey: Boolean(process.env.OPUS_API_KEY),
      hasOrgId: Boolean(process.env.OPUS_ORG_ID),
    });
  }

  if (req.method === 'GET' && urlPath === '/api/opus/proxy') {
    const targetUrl = fullUrl.searchParams.get('url') || '';
    if (!/^https:\/\/([a-z0-9-]+\.)*(opus\.pro|googleapis\.com|cloudfront\.net)\//i.test(targetUrl)) {
      return sendJson(res, 400, { error: 'Invalid or disallowed Opus asset URL' });
    }
    try {
      const upstream = await fetch(targetUrl);
      if (!upstream.ok) return sendJson(res, upstream.status, { error: `Asset fetch failed (${upstream.status})` });
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(200, {
        'Content-Type': upstream.headers.get('content-type') || 'video/mp4',
        'Content-Length': buf.length,
        'Cache-Control': 'no-store',
        'Cross-Origin-Resource-Policy': 'same-origin',
      });
      return res.end(buf);
    } catch (err) {
      return sendJson(res, 502, { error: err?.message || 'Proxy error' });
    }
  }

  if (!key) {
    return sendJson(res, 401, { error: 'Missing OpusClip API key (provide in Agents menu or OPUS_API_KEY env var)' });
  }

  try {
    if (req.method === 'POST' && urlPath === '/api/opus/upload') {
      const linkResp = await fetch(`${OPUS_BASE}/api/upload-links`, {
        method: 'POST',
        headers: opusHeaders(key, orgId, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({ video: { usecase: 'LocalUpload' } }),
      });
      const linkData = await linkResp.json().catch(() => ({}));
      if (!linkResp.ok || !linkData.url) {
        return sendJson(res, linkResp.status || 502, { error: linkData.message || linkData.error || 'Failed to get Opus upload link', details: linkData });
      }

      const fileBuf = await readBody(req);
      const mimeType = req.headers['content-type'] || 'video/mp4';

      // Initiate GCS resumable upload session
      const initResp = await fetch(linkData.url, {
        method: 'POST',
        headers: {
          'x-goog-resumable': 'start',
          'Content-Type': mimeType,
        },
      });
      const sessionUri = initResp.headers.get('location') || linkData.url;

      const putResp = await fetch(sessionUri, {
        method: 'PUT',
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(fileBuf.length),
        },
        body: fileBuf,
      });
      if (!putResp.ok) {
        const errTxt = await putResp.text().catch(() => '');
        return sendJson(res, putResp.status, { error: `Opus storage upload failed (${putResp.status})`, details: errTxt.slice(0, 300) });
      }

      const cleanUrl = linkData.url.split('?')[0];
      return sendJson(res, 200, {
        ok: true,
        uploadId: linkData.uploadId,
        videoUrl: linkData.url,
        cleanUrl,
        dnsUrl: linkData.dnsUrl,
      });
    }

    if (req.method === 'POST' && urlPath === '/api/opus/projects') {
      const bodyBuf = await readBody(req);
      const resp = await fetch(`${OPUS_BASE}/api/clip-projects`, {
        method: 'POST',
        headers: opusHeaders(key, orgId, { 'Content-Type': 'application/json' }),
        body: bodyBuf.toString('utf8'),
      });
      const data = await resp.json().catch(() => ({}));
      return sendJson(res, resp.status, data);
    }

    if (req.method === 'GET' && urlPath.startsWith('/api/opus/projects/')) {
      const projectId = encodeURIComponent(urlPath.slice('/api/opus/projects/'.length));
      const [projResp, clipsResp] = await Promise.all([
        fetch(`${OPUS_BASE}/api/clip-projects/${projectId}`, { headers: opusHeaders(key, orgId) }),
        fetch(`${OPUS_BASE}/api/exportable-clips?q=findByProjectId&projectId=${projectId}`, { headers: opusHeaders(key, orgId) }),
      ]);
      const project = await projResp.json().catch(() => ({}));
      const clips = await clipsResp.json().catch(() => []);
      if (!projResp.ok && !clipsResp.ok) {
        return sendJson(res, projResp.status || 502, { error: project.message || 'Failed to poll OpusClip project', project });
      }
      return sendJson(res, 200, { project, clips: Array.isArray(clips) ? clips : (clips.clips || clips.data || []) });
    }

    return sendJson(res, 404, { error: 'Unknown /api/opus route' });
  } catch (err) {
    return sendJson(res, 502, { error: err?.message || 'OpusClip upstream error' });
  }
}

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(302, { Location: '/?app' });
    return res.end();
  }
  const fullUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const urlPath = decodeURIComponent(fullUrl.pathname);

  if (urlPath.startsWith('/api/opus/')) {
    return handleOpusApi(req, res, urlPath, fullUrl);
  }

  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(ROOT, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'credentialless',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`ScreenPlay local site running at http://localhost:${PORT}`);
});
