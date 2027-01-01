import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm' };

function sendFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname.startsWith('/api/')) {
    const name = url.pathname.slice(5);
    const file = path.join(root, 'api', name + '.js');
    if (!fs.existsSync(file)) { res.writeHead(404); res.end('{}'); return; }
    const handler = require(file);
    req.body = undefined;
    await handler(req, res);
    return;
  }
  let rel = decodeURIComponent(url.pathname);
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const redirect = (vercel.redirects || []).find((rule) => rule.source === rel.replace(/\/+$/, '') || rule.source === rel);
  if (redirect) {
    res.writeHead(redirect.permanent ? 308 : 307, { Location: redirect.destination });
    res.end();
    return;
  }
  if (rel === '/') rel = '/index.html';
  if (rel === '/admin' || rel === '/admin/') rel = '/admin/index.html';
  if (rel === '/newsroom' || rel === '/newsroom/') rel = '/newsroom.html';
  else if (/^\/newsroom\/[a-z0-9-]+\/?$/i.test(rel)) rel = '/newsroom.html';
  else if (/^\/p\/[^/]+$/.test(rel) || (/^\/[a-z0-9-]+$/.test(rel) && !fs.existsSync(path.join(root, rel)))) rel = '/page.html';
  const file = path.join(root, rel);
  if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    sendFile(res, path.join(root, '404.html'));
    return;
  }
  sendFile(res, file);
});

server.listen(8787, '127.0.0.1', () => console.log('dev on 8787'));
