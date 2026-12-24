import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Serves `out` the way GitHub Pages does: files by extension,
 * text compressed, and 404.html for the rest. */
const root = join(import.meta.dirname, '../out');
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const path = normalize(pathname === '/' ? '/index.html' : pathname);
  const type = types[extname(path)] ?? 'application/octet-stream';
  try {
    const body = await readFile(join(root, path));
    const headers = { 'content-type': type };
    if (/text|xml/.test(type)) {
      response
        .writeHead(200, { ...headers, 'content-encoding': 'gzip' })
        .end(gzipSync(body));
    } else {
      response.writeHead(200, headers).end(body);
    }
  } catch {
    const body = await readFile(join(root, '404.html'));
    response.writeHead(404, { 'content-type': types['.html'] }).end(body);
  }
}).listen(3111, () => console.log('http://localhost:3111'));
