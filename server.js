// Servidor de producción: solo entrega los archivos ya compilados.
// `ng serve` es solo para desarrollo local.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const port = Number(process.env.PORT || 8080);
const root = path.join(__dirname, 'dist', 'eddy-blog', 'browser');

const types = {
  '.avif': 'image/avif',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

/** Lista cerrada: solo existe lo que salió de la compilación. */
function readFiles(dir, prefix = '') {
  const files = new Map();
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const url = `${prefix}/${entry.name}`;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) for (const item of readFiles(file, url)) files.set(...item);
    else if (entry.isFile() && types[path.extname(file).toLowerCase()]) {
      files.set(url, { file, size: fs.statSync(file).size });
    }
  }
  return files;
}

const files = readFiles(root);
if (!files.has('/index.html')) throw new Error('Falta compilar la web: npm run build');

function text(response, status, message, headers = {}) {
  response.writeHead(status, {
    ...securityHeaders,
    'Content-Type': 'text/plain; charset=utf-8',
    ...headers,
  });
  response.end(message);
}

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return text(response, 405, 'Método no permitido', { Allow: 'GET, HEAD' });
  }
  let pathname;
  try {
    pathname = decodeURIComponent(String(request.url).split(/[?#]/)[0]);
  } catch {
    return text(response, 400, 'Solicitud no válida');
  }
  let found = files.get(pathname);
  if (!found) {
    // Rutas de la web (/blog/…) abren index.html; lo demás no existe.
    if (!/^\/[\p{L}\p{N}/_-]*$/u.test(pathname)) return text(response, 404, 'No encontrado');
    found = files.get('/index.html');
  }
  const { file, size } = found;
  const hashed = /-[A-Za-z0-9_-]{8}\.(js|css)$/.test(file);
  const headers = {
    ...securityHeaders,
    'Content-Type': types[path.extname(file).toLowerCase()],
    'Accept-Ranges': 'bytes',
    'Cache-Control': file.endsWith('.html')
      ? 'no-cache'
      : hashed
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600',
  };
  let start = 0;
  let end = size - 1;
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || '');
  if (range) {
    start = Number(range[1]);
    end = Math.min(range[2] ? Number(range[2]) : end, end);
    if (start > end) return text(response, 416, '', { 'Content-Range': `bytes */${size}` });
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = size ? end - start + 1 : 0;
  response.writeHead(range ? 206 : 200, headers);
  if (request.method === 'HEAD' || !size) return response.end();
  const stream = fs.createReadStream(file, { start, end });
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
});

server.listen(port, '0.0.0.0', () => console.log(`eddypena.com.do en el puerto ${port}`));
