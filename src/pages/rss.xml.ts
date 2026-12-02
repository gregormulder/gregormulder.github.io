import type { APIRoute } from 'astro';
import { entries, entryUrl } from '../lib/content';
import { absolute, xml } from '../lib/discovery';
import {weeklyBulletins,bulletinUrl} from '../lib/bulletins';
import { href } from '../lib/urls';

export const GET: APIRoute = async ({ site }) => {
  const research = (await entries())
    .filter(({data}) => data.status === 'approved' && data.category !== 'project' && data.date)
    .map(entry => ({title:entry.data.title, summary:entry.data.summary, date:entry.data.date!,
      publishedOn:entry.data.publishedOn, path:entryUrl(entry)}));
  const issues = [...research, ...weeklyBulletins.map(b => ({...b, path:bulletinUrl(b.id)}))]
    .sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title,'en-GB'));
  const items = issues.map(issue => {
    const url = xml(absolute(issue.path, site));
    const pubDate = issue.publishedOn ? `<pubDate>${new Date(issue.publishedOn+'T00:00:00Z').toUTCString()}</pubDate>` : '';
    return `<item><title>${xml(issue.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${pubDate}<description>${xml(issue.summary)}</description></item>`;
  });
  const url = xml(absolute(href('/research/'), site));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Gregor Mulder | Market Research</title><link>${url}</link>
<description>Weekly outlooks, structural investment themes and research reviews by Gregor Mulder.</description>
<language>en-gb</language><atom:link href="${xml(absolute(href('/rss.xml'), site))}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>\n`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
