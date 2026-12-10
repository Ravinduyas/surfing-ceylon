// Static build for GitHub Pages: node scripts/build-pages.mjs [repo-name]
// The site is served from https://<user>.github.io/<repo-name>/, so every link starts with /<repo-name>.
// The result is in out/: publish that folder to the gh-pages branch.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const repo = process.argv[2] || 'surfing-ceylon';
const base = '/' + repo;
const env = { ...process.env, PAGES_EXPORT: '1', NEXT_PUBLIC_BASE_PATH: base, NEXT_TELEMETRY_DISABLED: '1' };
const r = spawnSync('npx next build', { stdio: 'inherit', env, shell: true });
if (r.status !== 0) process.exit(r.status ?? 1);

// GitHub Pages runs Jekyll by default, which would hide the _next folder.
writeFileSync('out/.nojekyll', '');

// The old static site's addresses (camp.html and so on) forward to the new ones.
const moved = { camp: 'camp/', spots: 'spots/', packages: 'packages/', contact: 'contact/', book: 'book/' };
for (const [old, to] of Object.entries(moved)) {
  const url = `${base}/${to}`;
  writeFileSync(`out/${old}.html`,
    `<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><link rel="canonical" href="${url}">` +
    `<meta http-equiv="refresh" content="0; url=${url}"><script>location.replace(${JSON.stringify(url)}+location.search+location.hash)</script>` +
    `<a href="${url}">This page has moved.</a>\n`);
}
console.log('\nStatic site ready in out/ (served under ' + base + '/)');
