import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [
  'site.js',
  'page.js',
  'newsroom.js',
  'admin/admin.js',
  'api/_auth.js',
  'api/login.js',
  'api/logout.js',
  'api/save.js',
  'api/session.js',
  'scripts/dev-server.mjs',
  'scripts/lint.mjs',
  'scripts/typecheck.mjs',
  'scripts/build.mjs'
];

let failed = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
  if (result.status !== 0) {
    failed = true;
    process.stderr.write(result.stderr || result.stdout || ('Failed to parse ' + file + '\n'));
  }
}

if (failed) process.exit(1);
console.log('lint ok');
