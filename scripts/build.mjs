import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'index.html',
  'newsroom.html',
  'newsroom.js',
  'page.html',
  'page.js',
  'site.js',
  'content.json',
  'vercel.json',
  'admin/index.html',
  'admin/admin.js',
  'admin/admin.css',
  'api/save.js'
];

const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error('Missing files: ' + missing.join(', '));
  process.exit(1);
}

const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!index.includes('href="/newsroom"')) {
  console.error('Homepage is missing the Newsroom link.');
  process.exit(1);
}

console.log('build ok');
