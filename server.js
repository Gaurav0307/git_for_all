'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.jsonl');
const MAX_FEEDBACK_BYTES = 8 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt']);

function getCacheControl(relPath) {
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized === 'sw.js') {
    return 'no-cache, no-store, must-revalidate';
  }
  if (normalized === 'index.html' || normalized === 'manifest.webmanifest' || normalized.endsWith('.css') || normalized.endsWith('.js')) {
    return 'no-cache';
  }
  if (normalized.startsWith('icons/')) {
    return 'public, max-age=604800, immutable';
  }
  return 'public, max-age=3600';
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function resolveSafePath(urlPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return null;
  }

  const target = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const absolute = path.resolve(ROOT_DIR, target);

  if (absolute !== ROOT_DIR && !absolute.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }

  const rel = path.relative(ROOT_DIR, absolute).replace(/\\/g, '/');
  if (
    !rel ||
    rel.split('/').some((seg) => seg.startsWith('.')) ||
    rel === 'server.js' ||
    rel === 'package.json' ||
    rel.startsWith('data/')
  ) {
    return null;
  }

  return { absolute, rel };
}

function makeEtag(stats) {
  return `W/"${stats.size.toString(16)}-${Math.floor(stats.mtimeMs).toString(16)}"`;
}

function pickEncoding(req, ext) {
  if (!COMPRESSIBLE_EXTS.has(ext)) return null;
  const accept = String(req.headers['accept-encoding'] || '');
  if (/\bbr\b/.test(accept)) return 'br';
  if (/\bgzip\b/.test(accept)) return 'gzip';
  return null;
}

function serveBufferFile(req, res, absPath, relPath, stats) {
  const etag = makeEtag(stats);
  const headers = {
    'ETag': etag,
    'Cache-Control': getCacheControl(relPath),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Vary': 'Accept-Encoding'
  };

  if (relPath === 'sw.js') {
    headers['Service-Worker-Allowed'] = '/';
  }

  const ifNoneMatch = req.headers['if-none-match'];
  if (ifNoneMatch) {
    const tags = String(ifNoneMatch).split(',').map((t) => t.trim());
    if (tags.includes('*') || tags.includes(etag)) {
      res.writeHead(304, headers);
      return res.end();
    }
  }

  const ext = path.extname(relPath).toLowerCase();
  headers['Content-Type'] = MIME_TYPES[ext] || 'application/octet-stream';

  const encoding = stats.size > 1024 ? pickEncoding(req, ext) : null;

  if (!encoding) {
    headers['Content-Length'] = stats.size;
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(absPath);
    stream.on('error', () => {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
    });
    return stream.pipe(res);
  }

  fs.readFile(absPath, (err, raw) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Internal Server Error');
    }
    const compress = encoding === 'br' ? zlib.brotliCompress : zlib.gzip;
    const opts = encoding === 'br'
      ? { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }
      : { level: 6 };

    compress(raw, opts, (zErr, compressed) => {
      if (zErr) {
        headers['Content-Length'] = raw.length;
        res.writeHead(200, headers);
        return res.end(req.method === 'HEAD' ? undefined : raw);
      }
      headers['Content-Encoding'] = encoding;
      headers['Content-Length'] = compressed.length;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : compressed);
    });
  });
}

function serveFile(req, res, fileInfo) {
  fs.stat(fileInfo.absolute, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      if (!path.extname(fileInfo.rel) && (req.headers.accept || '').includes('text/html')) {
        const indexPath = path.join(ROOT_DIR, 'index.html');
        return fs.stat(indexPath, (idxErr, idxStats) => {
          if (idxErr || !idxStats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Not Found');
          }
          serveBufferFile(req, res, indexPath, 'index.html', idxStats);
        });
      }

      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not Found');
    }

    serveBufferFile(req, res, fileInfo.absolute, fileInfo.rel, stats);
  });
}

function handleFeedback(req, res) {
  let bytes = 0;
  let tooLarge = false;
  const chunks = [];

  req.on('error', () => {
    if (!res.headersSent) sendJson(res, 400, { error: 'Request stream error.' });
  });

  req.on('data', (chunk) => {
    if (tooLarge) return;
    bytes += chunk.length;
    if (bytes > MAX_FEEDBACK_BYTES) {
      tooLarge = true;
      chunks.length = 0;
      if (!res.headersSent) {
        res.setHeader('Connection', 'close');
        sendJson(res, 413, { error: 'Feedback payload too large.' });
      }
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (tooLarge || res.writableEnded) return;
    let payload;
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON body.' });
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return sendJson(res, 400, { error: 'JSON body must be an object.' });
    }

    const allowedTypes = new Set(['suggestion', 'typo', 'praise']);
    const rawType = typeof payload.type === 'string' ? payload.type : 'suggestion';
    const type = allowedTypes.has(rawType) ? rawType : 'suggestion';
    const command = typeof payload.command === 'string' ? payload.command.trim().slice(0, 80) : '';
    const message = typeof payload.message === 'string' ? payload.message.trim().slice(0, 1200) : '';

    if (message.length < 5) {
      return sendJson(res, 400, { error: 'Please enter at least 5 characters.' });
    }

    const entry = {
      id: crypto.randomUUID(),
      type,
      command,
      message,
      createdAt: new Date().toISOString()
    };

    fs.mkdir(DATA_DIR, { recursive: true }, (dirErr) => {
      if (dirErr) return sendJson(res, 500, { error: 'Could not save feedback.' });
      fs.appendFile(FEEDBACK_FILE, JSON.stringify(entry) + '\n', 'utf8', (writeErr) => {
        if (writeErr) return sendJson(res, 500, { error: 'Could not save feedback.' });
        sendJson(res, 201, { ok: true, id: entry.id });
      });
    });
  });
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://${HOST}:${PORT}`);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  if (parsedUrl.pathname === '/api/feedback' && req.method === 'POST') {
    return handleFeedback(req, res);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      'Content-Type': 'text/plain; charset=utf-8',
      Allow: 'GET, HEAD, POST'
    });
    return res.end('Method Not Allowed');
  }

  if (parsedUrl.pathname === '/health') {
    return sendJson(res, 200, {
      status: 'ok',
      app: 'git-for-all',
      version: '2.0.0',
      uptime: Math.round(process.uptime())
    });
  }

  const fileInfo = resolveSafePath(parsedUrl.pathname);
  if (!fileInfo) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  serveFile(req, res, fileInfo);
});

server.listen(PORT, HOST, () => {
  console.log(`Git For All server running at http://${HOST}:${PORT}/`);
});

function shutdown(signal) {
  console.log(`\nReceived ${signal}, shutting down server...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
