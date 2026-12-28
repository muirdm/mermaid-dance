// Run before every publish (npm test does it, too). A browser keeps files for a while, and one old file among new ones can stop the whole page.
// So every script and style gets an address that changes when the file does. This writes the list into index.html, as an import map.
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url),
  files = [...new Set(execSync('git ls-files -co --exclude-standard "*.js" "*.mjs" "*.css"', { cwd: root }).toString().trim().split('\n'))]
    .filter((f) => !/^(test|tools)\//.test(f))
    .sort();
const stamp = (f) =>
    createHash('sha256')
      .update(readFileSync(new URL(f, root)))
      .digest('hex')
      .slice(0, 8),
  imports = {},
  styles = {};
for (const f of files)
  try {
    (f.endsWith('.css') ? styles : imports)[f.endsWith('.css') ? f : `/${f}`] = f.endsWith('.css') ? stamp(f) : `/${f}?v=${stamp(f)}`;
  } catch {
    /* it was deleted */
  }
let page = readFileSync(new URL('index.html', root), 'utf8');
page = page.replace(
  /<!-- files -->[\s\S]*?<!-- \/files -->/,
  () =>
    `<!-- files -->\n<script>globalThis.__styles = ${JSON.stringify(styles)};</script>\n<script type="importmap">${JSON.stringify({ imports })}</script>\n<link rel="stylesheet" href="css/style.css?v=${styles['css/style.css']}">\n<!-- /files -->`,
);
writeFileSync(new URL('index.html', root), page);
