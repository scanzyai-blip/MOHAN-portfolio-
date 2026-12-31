import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
const errors = [];

function need(cond, message) {
  if (!cond) errors.push(message);
}

need(content && typeof content === 'object', 'content.json must be an object');
need(content.seo && content.seo.title, 'seo.title is required');
need(content.hero && content.hero.title, 'hero.title is required');
need(content.contact && content.contact.email, 'contact.email is required');
need(Array.isArray(content.projects), 'projects must be an array');
need(content.nav && content.nav.newsroom === 'Newsroom', 'nav.newsroom must be Newsroom');
need(content.newsroom && typeof content.newsroom === 'object', 'newsroom object is required');
need(Array.isArray(content.newsroom && content.newsroom.posts), 'newsroom.posts must be an array');
need(String(content.newsroom.empty || '').length > 0, 'newsroom empty state text is required');

const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const sources = (vercel.rewrites || []).map((rule) => rule.source);
need(sources.indexOf('/newsroom') !== -1, 'vercel rewrite for /newsroom is required');
need(sources.indexOf('/newsroom/:slug') !== -1, 'vercel rewrite for /newsroom/:slug is required');
need(sources.indexOf('/newsroom') < sources.indexOf('/:slug'), '/newsroom rewrite must come before /:slug');
need(vercel.outputDirectory === '.', 'Vercel outputDirectory must stay the static site root');

if (errors.length) {
  errors.forEach((error) => console.error(error));
  process.exit(1);
}
console.log('typecheck ok');
