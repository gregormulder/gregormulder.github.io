import { z } from 'astro/zod';
import { dateString, citation, reviewState } from './research-schema';
import { observationSet } from './market-observations';
import { href } from './urls';

const text = z.string().trim().min(1);
const bulletin = z.object({
  status: reviewState, observationSet: text, title: text, summary: text, conclusion: text,
  date: dateString, publishedOn: dateString.optional(), horizon: text, sources: z.array(citation).min(1),
});
const files = import.meta.glob('../data/weekly-bulletins/*.json', {eager: true, import:'default'});

// A short bulletin has its own clearance. Its sources and figures stand independently of any full outlook.
export const weeklyBulletins = Object.entries(files).map(([file, raw]) => {
  const record = bulletin.parse(raw);
  const {date: cutoff, summary: unitsSummary, ...observations} = observationSet(record.observationSet);
  const id = file.split('/').pop()!.replace(/\.json$/, '');
  if (cutoff > record.date || (record.publishedOn && record.publishedOn < record.date)) throw new Error(`Check the dates in weekly bulletin ${id}.`);
  if (record.status === 'approved' && observations.metrics.some(metric => metric.verification !== 'verified')) {
    throw new Error(`Approve only independently verified observations for bulletin ${id}.`);
  }
  return {...record, ...observations, id, cutoff, unitsSummary};
}).filter(record => record.status === 'approved').sort((a,b) => b.date.localeCompare(a.date));

export const bulletinUrl = (id: string) => href(`/research/bulletins/${id}/`);
