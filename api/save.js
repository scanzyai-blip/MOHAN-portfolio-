const { readSession, send, readJson } = require('./_auth');

const REPO = process.env.GITHUB_REPO || 'scanzyai-blip/MOHAN-portfolio-';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const MAX_IMAGE = 2.5 * 1024 * 1024;
const MAX_VIDEO = 3 * 1024 * 1024;

function gh(path, options = {}) {
  return fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'mohan-portfolio-admin',
      ...(options.headers || {})
    }
  });
}

function safeName(name) {
  const base = String(name || 'image').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return base.slice(0, 80) || 'image';
}

function validContent(content) {
  return content && typeof content === 'object' && content.seo && content.hero && content.contact && Array.isArray(content.projects);
}

async function commitFiles(files, message) {
  const refRes = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
  if (!refRes.ok) throw new Error('Could not read the GitHub branch.');
  const ref = await refRes.json();
  const commitRes = await gh(`/repos/${REPO}/git/commits/${ref.object.sha}`);
  if (!commitRes.ok) throw new Error('Could not read the latest commit.');
  const commit = await commitRes.json();

  const tree = [];
  for (const file of files) {
    const blobRes = await gh(`/repos/${REPO}/git/blobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: file.content, encoding: file.encoding })
    });
    if (!blobRes.ok) throw new Error('Could not upload a file to GitHub.');
    const blob = await blobRes.json();
    tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const treeRes = await gh(`/repos/${REPO}/git/trees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ base_tree: commit.tree.sha, tree })
  });
  if (!treeRes.ok) throw new Error('Could not create the GitHub tree.');
  const newTree = await treeRes.json();

  const newCommitRes = await gh(`/repos/${REPO}/git/commits`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, tree: newTree.sha, parents: [ref.object.sha] })
  });
  if (!newCommitRes.ok) throw new Error('Could not create the GitHub commit.');
  const newCommit = await newCommitRes.json();

  const updateRes = await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sha: newCommit.sha })
  });
  if (!updateRes.ok) throw new Error('Could not update the GitHub branch.');
  return newCommit.sha;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!readSession(req)) return send(res, 401, { error: 'Please sign in again.' });
  if (!process.env.GITHUB_TOKEN && process.env.LOCAL_ADMIN_SAVE !== '1') return send(res, 503, { error: 'Publishing is not configured yet.' });

  try {
    const body = await readJson(req);
    if (!validContent(body.content)) return send(res, 400, { error: 'Content is incomplete.' });
    if (!body.content.newsroom || typeof body.content.newsroom !== 'object') {
      body.content.newsroom = { title: 'Newsroom', intro: 'Updates from Mohan Washington.', empty: 'No stories yet — check back soon.', posts: [] };
    }
    if (!Array.isArray(body.content.newsroom.posts)) body.content.newsroom.posts = [];

    const files = [{
      path: 'content.json',
      encoding: 'utf-8',
      content: JSON.stringify(body.content, null, 2) + '\n'
    }];

    for (const image of body.images || []) {
      const type = String(image.type || '');
      const isImage = /^image\/(jpeg|png|webp)$/.test(type);
      const isVideo = /^video\/(mp4|webm)$/.test(type);
      if (!isImage && !isVideo) return send(res, 400, { error: 'Files must be JPG, PNG, WebP, MP4, or WebM.' });
      const buf = Buffer.from(String(image.data || ''), 'base64');
      const limit = isVideo ? MAX_VIDEO : MAX_IMAGE;
      if (!buf.length || buf.length > limit) return send(res, 400, { error: isVideo ? 'Each video must be under 3 MB. Use a YouTube or Vimeo link for larger videos.' : 'Each image must be under 2.5 MB.' });
      const ext = isVideo ? (type === 'video/webm' ? 'webm' : 'mp4') : type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
      const filename = safeName(image.name).replace(/\.(jpe?g|png|webp)$/i, '') + '.' + ext;
      files.push({ path: `assets/${filename}`, encoding: 'base64', content: buf.toString('base64') });
    }

    if (process.env.LOCAL_ADMIN_SAVE === '1') {
      const fs = require('fs');
      const path = require('path');
      for (const file of files) {
        const dest = path.join(process.cwd(), file.path);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, file.encoding === 'base64' ? Buffer.from(file.content, 'base64') : file.content);
      }
      return send(res, 200, { ok: true, message: 'Published, live in ~1 min' });
    }

    const sha = await commitFiles(files, 'Update portfolio content from admin');
    return send(res, 200, { ok: true, sha, message: 'Published, live in ~1 min' });
  } catch (err) {
    return send(res, 500, { error: err.message || 'Save failed.' });
  }
};
