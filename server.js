/* Prévia local sem dependências. Execute: node server.js */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const HOST = '127.0.0.1';
const portText = process.env.PORT || '4173';
const PORT = Number(portText);
const ROOT = fs.realpathSync(__dirname);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

if (!/^\d+$/.test(portText) || !Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error('Porta inválida. Use PORT entre 1 e 65535.');
  process.exit(1);
}

function isSafeRelative(relative) {
  return !path.isAbsolute(relative)
    && relative !== '..'
    && !relative.startsWith(`..${path.sep}`)
    && !relative.split(/[\\/]/).some(part => part.startsWith('.'));
}

function reply(res, method, status, message, headers = {}) {
  const body = `${message}\n`;
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  res.end(method === 'HEAD' ? undefined : body);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    reply(res, req.method, 405, 'Método não permitido.', { Allow: 'GET, HEAD' });
    return;
  }

  let requested;
  try {
    requested = decodeURIComponent((req.url || '/').split(/[?#]/, 1)[0]);
  } catch {
    reply(res, req.method, 400, 'Endereço inválido.');
    return;
  }

  // Validação antes da normalização impede travessia e fluxos NTFS no Windows.
  const segments = requested.replace(/\\/g, '/').split('/').filter(Boolean);
  if (!requested.startsWith('/') || requested.includes('\0') || requested.includes(':')
      || segments.some(segment => segment.startsWith('.'))) {
    reply(res, req.method, 403, 'Acesso não permitido.');
    return;
  }

  try {
    let target = path.resolve(ROOT, ...segments);
    if (!isSafeRelative(path.relative(ROOT, target))) {
      reply(res, req.method, 403, 'Acesso não permitido.');
      return;
    }

    // realpath também bloqueia links simbólicos que apontem para fora da pasta.
    target = await fs.promises.realpath(target);
    if (!isSafeRelative(path.relative(ROOT, target))) {
      reply(res, req.method, 403, 'Acesso não permitido.');
      return;
    }

    let info = await fs.promises.stat(target);
    if (info.isDirectory()) {
      target = await fs.promises.realpath(path.join(target, 'index.html'));
      if (!isSafeRelative(path.relative(ROOT, target))) {
        reply(res, req.method, 403, 'Acesso não permitido.');
        return;
      }
      info = await fs.promises.stat(target);
    }
    if (!info.isFile()) {
      reply(res, req.method, 404, 'Arquivo não encontrado.');
      return;
    }

    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    const stream = fs.createReadStream(target);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  } catch (error) {
    const status = error.code === 'EACCES' || error.code === 'EPERM' ? 403 : 404;
    reply(res, req.method, status, status === 403 ? 'Acesso não permitido.' : 'Arquivo não encontrado.');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? `A porta ${PORT} já está em uso. Defina outra porta na variável PORT.`
    : `Não foi possível iniciar a prévia: ${error.message}`);
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`Socks Lab — prévia local em http://${HOST}:${PORT}`);
  console.log('Pressione Ctrl+C para encerrar.');
});

function shutdown() {
  server.close(() => process.exit(0));
  if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();
  const timer = setTimeout(() => {
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    process.exit(0);
  }, 1500);
  timer.unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
