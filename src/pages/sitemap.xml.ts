import type { APIRoute } from 'astro';
import { entries, entryUrl } from '../lib/content';
import { absolute, fixedPages, xml } from '../lib/discovery';
import {weeklyBulletins,bulletinUrl} from '../lib/bulletins';
import { href } from '../lib/urls';

export const GET: APIRoute = async ({ site }) => {
  const pages: { path: string; modified?: string }[] = fixedPages.map((path) => ({ path: href(path) }));
  for (const entry of await entries()) {
    if (entry.data.status === 'approved') {
      pages.push({ path: entryUrl(entry), modified: entry.data.updated ?? entry.data.date });
    }
  }
  for (const bulletin of weeklyBulletins) pages.push({path:bulletinUrl(bulletin.id), modified:bulletin.publishedOn});
  const urls = pages.map(({ path, modified }) =>
    `  <url><loc>${xml(absolute(path, site))}</loc>${modified ? `<lastmod>${xml(modified)}</lastmod>` : ''}</url>`
  );
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
