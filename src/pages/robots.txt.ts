import type { APIRoute } from 'astro';
import { isReview } from '../lib/content';
import { absolute } from '../lib/discovery';
import { href } from '../lib/urls';

export const GET: APIRoute = ({ site }) => {
  const rules = isReview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nSitemap: ${absolute(href('/sitemap.xml'), site)}\n`;
  return new Response(rules, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
