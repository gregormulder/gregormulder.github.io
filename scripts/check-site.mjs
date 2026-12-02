import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { parse } from 'parse5';

const { values, positionals } = parseArgs({ options: { review: { type: 'boolean' } }, allowPositionals: true });
const directory = resolve(positionals[0] ?? 'dist');
const origin = new URL(process.env.SITE_URL || 'https://gregormulder.github.io').origin;
const base = '/' + (process.env.BASE_PATH || '').split('/').filter(Boolean).join('/');
const prefix = base === '/' ? '' : base;
const review = values.review === true;
const errors = [];
const external = new Set();
const references = [];
const pageIds = new Map();
const titles = new Set();
const visibleText = [];

async function listFiles(root, relative = '') {
  const result = [];
  for (const file of await readdir(join(root, relative), { withFileTypes: true })) {
    const name = relative ? relative + '/' + file.name : file.name;
    if (file.isDirectory()) result.push(...await listFiles(root, name));
    else result.push(name);
  }
  return result;
}

function walk(node, cb) {
  cb(node);
  for (const child of node.childNodes ?? []) walk(child, cb);
}

function required(condition, message) {
  if (!condition) errors.push(message);
}

function publicPath(file) {
  return prefix + '/' + file.replace(/(^|\/)index\.html$/, '$1');
}

const allFiles = new Set(await listFiles(directory));
const pageFiles = [...allFiles].filter(file => extname(file) === '.html');
assert(pageFiles.length, 'No HTML documents found in ' + directory);
for (const file of pageFiles) {
  const html = await readFile(join(directory, file), 'utf8');
  const document = parse(html);
  const ids = new Set();
  const meta = {};
  let title = '';
  let language;
  let canonical;
  let h1 = 0;
  walk(document, node => {
    if (!node.tagName) return;
    const attr = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    if (attr.id) {
      required(!ids.has(attr.id), file + ' repeats id ' + attr.id);
      ids.add(attr.id);
    }
    if (node.tagName === 'html') language = attr.lang;
    if (node.tagName === 'title' && node.namespaceURI === 'http://www.w3.org/1999/xhtml') {
      title = node.childNodes.map(n => n.value ?? '').join('').trim();
    }
    if (node.tagName === 'h1') h1++;
    if (node.tagName === 'meta') meta[attr.name || attr.property] = attr.content;
    if (node.tagName === 'link' && attr.rel === 'canonical') canonical = attr.href;
    if (node.tagName === 'img') required(Object.hasOwn(attr, 'alt'), file + ' has an image without alt text');
    for (const key of ['href', 'src', 'poster', 'action']) {
      if (attr[key] !== undefined) references.push({ file, value: attr[key] });
    }
    if (attr.srcset && !attr.srcset.startsWith('data:')) {
      for (const candidate of attr.srcset.split(',')) {
        references.push({ file, value: candidate.trim().split(/\s+/)[0] });
      }
    }
    if (attr.type === 'application/ld+json') {
      try { JSON.parse(node.childNodes.map(n => n.value ?? '').join('')); }
      catch { errors.push(file + ' has invalid JSON-LD'); }
    }
  });
  if (!review) {
    const words = [];
    walk(document, node => {
      if (node.nodeName === '#text' && node.parentNode?.tagName !== 'style') words.push(node.value);
    });
    visibleText.push(words.join(' ').replace(/\s+/g, ' '));
  }
  pageIds.set(file, ids);
  const url = origin + publicPath(file);
  required(language?.toLowerCase().startsWith('en'), file + ' needs an English document language');
  required(h1 === 1, file + ' needs one primary heading, found ' + h1);
  required(title && !titles.has(title), file + ' needs a unique document title');
  titles.add(title);
  required(meta.description, file + ' is missing a page description');
  required(canonical === url, file + ' canonical should be ' + url + ', got ' + canonical);
  required(meta['og:url'] === url && meta['og:title'] && meta['og:description'], file + ' has incomplete Open Graph metadata');
  if (meta['og:image']) references.push({ file, value: meta['og:image'] });
  if (review) required(meta.robots?.includes('noindex'), file + ' needs noindex in a review build');
  else required(!meta.robots?.includes('noindex'), file + ' is excluded from indexing in production');
}

for (const file of allFiles) {
  if (extname(file) === '.css') {
    const css = await readFile(join(directory, file), 'utf8');
    for (const [, value] of css.matchAll(/url\(\s*["']?([^)'"]+)["']?\s*\)/gi)) references.push({ file, value: value.trim() });
  }
  required(!/(^|\/)(?:\.git|private|evidence|attachments|dist-review)(\/|$)|(^|\/)\.env($|\.)/i.test(file), 'Private path in output: ' + file);
  required(!/\.(?:pem|key|p12|pfx)$/i.test(file), 'Sensitive file extension in output: ' + file);
}

function linkTarget(file, value) {
  if (!value || value === '#') return errors.push(file + ' has an empty destination');
  let url;
  try { url = new URL(value, origin + publicPath(file)); }
  catch { return errors.push(file + ' has an invalid URL: ' + value); }
  if (['mailto:', 'tel:', 'data:'].includes(url.protocol)) return;
  if (!['http:', 'https:'].includes(url.protocol)) return errors.push(file + ' uses unexpected URL scheme ' + url.protocol);
  if (url.origin !== origin) { external.add(url.href); return; }
  if (prefix && !url.pathname.startsWith(prefix + '/') && url.pathname !== prefix) {
    return errors.push(file + ' links outside configured base path: ' + value);
  }
  const path = decodeURIComponent(url.pathname.slice(prefix.length)).replace(/^\/|\/$/g, '');
  const target = allFiles.has(path) ? path : path ? path + '/index.html' : 'index.html';
  if (!allFiles.has(target)) return errors.push(file + ' references missing file: ' + value);
  if (url.hash && url.hash.toLowerCase() !== '#top' && pageIds.has(target)) {
    const id = decodeURIComponent(url.hash.slice(1));
    required(pageIds.get(target).has(id), file + ' references missing fragment: ' + value);
  }
}

const sitemap = await readFile(join(directory, 'sitemap.xml'), 'utf8');
const feed = await readFile(join(directory, 'rss.xml'), 'utf8');
const robots = await readFile(join(directory, 'robots.txt'), 'utf8');
required(robots.includes(review ? 'Disallow: /' : 'Sitemap: ' + origin + prefix + '/sitemap.xml'), 'robots.txt disagrees with the build mode or public origin');
for (const [file, text] of [['rss.xml', feed], ['sitemap.xml', sitemap]]) {
  for (const [, value] of text.matchAll(/<(?:loc|link)>([^<]+)<\//g)) {
    const decoded = value.replaceAll('&amp;', '&');
    required(decoded.startsWith(origin + '/'), file + ' contains a URL on an unexpected origin: ' + decoded);
    references.push({ file, value: decoded });
  }
}

// A missing link alone cannot detect an orphaned draft page or a feed leak.
const contentRoot = resolve('src/content/entries');
const publicText = visibleText.join('\n');
const entryPages = new Set();
let draftCount = 0;
for (const file of (await listFiles(contentRoot)).filter(name => name.endsWith('.md'))) {
  const source = await readFile(join(contentRoot, file), 'utf8');
  const header = source.split(/^---\s*$/m)[1] ?? '';
  const field = name => header.match(new RegExp(`^${name}: *['"]?([a-z-]+)`, 'm'))?.[1];
  const category = field('category');
  const status = field('status');
  required(['draft', 'approved'].includes(status), file + ' needs explicit publication status');
  const slug = file.replace(/\.md$/, '');
  const route = (category === 'project' ? 'projects/' : 'research/') + slug + '/';
  const path = route + 'index.html';
  entryPages.add(path);
  if (status === 'draft') draftCount++;
  if (status === 'draft' && !review) {
    // Even a gated article route can leak a preview or footnote on a public listing.
    const summary = header.match(/^summary:\s*(.+)$/m)?.[1].replace(/^['"]|['"]$/g, '').trim();
    if (summary?.length > 25) required(!publicText.includes(summary), file + ' draft summary appears in public output');
  }
  required(allFiles.has(path) === (review || status === 'approved'), path + ' disagrees with publication state');
  if (category === 'weekly' && (review || status === 'approved')) {
    required(pageIds.get(path)?.has('long-term-review'), path + ' is missing its weekly review of the long-term outlook');
  }
  const url = origin + prefix + '/' + route;
  required(sitemap.includes('<loc>' + url + '</loc>') === (status === 'approved'), file + ' sitemap visibility mismatch');
  required(feed.includes('<link>' + url + '</link>') === (status === 'approved' && category !== 'project'), file + ' RSS visibility mismatch');
}
const bulletinRoot = resolve('src/data/weekly-bulletins');
const bulletinFiles = await readdir(bulletinRoot).catch(error => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
for (const name of bulletinFiles.filter(name => name.endsWith('.json'))) {
  const bulletin = JSON.parse(await readFile(join(bulletinRoot, name), 'utf8'));
  const route = 'research/bulletins/' + name.slice(0,-5) + '/';
  const file = route + 'index.html';
  const url = origin + prefix + '/' + route;
  entryPages.add(file);
  const visible = bulletin.status === 'approved';
  required(allFiles.has(file) === visible, name + ' bulletin route visibility mismatch');
  required(sitemap.includes('<loc>' + url + '</loc>') === visible, name + ' bulletin sitemap mismatch');
  required(feed.includes('<link>' + url + '</link>') === visible, name + ' bulletin RSS mismatch');
}
for (const file of pageFiles) {
  if (!/^(?:research|projects)\/.+\/index\.html$/.test(file)) continue;
  if (['research/theses/index.html', 'research/forecasts/index.html'].includes(file)) continue;
  required(entryPages.has(file), file + ' has no corresponding source entry');
}
for (const { file, value } of references) linkTarget(file, value);
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Checked ${pageFiles.length} pages, ${references.length} local/external references, discovery files and ${draftCount} draft routes. Base ${base}. ${external.size} external destinations were syntax-checked.`);
}
