import { getCollection, type CollectionEntry } from 'astro:content';
import { forecastSchema, snapshotSchema } from './research-schema';
import { href } from './urls';
import { observationSet } from './market-observations';
import { checkWeeklyReviews } from './weekly-long-term';

export type Entry = CollectionEntry<'entries'>;
export const isReview = import.meta.env.DEV || import.meta.env.REVIEW_BUILD === '1';
export const canShow = (status: 'approved' | 'draft') => status === 'approved' || isReview;

export async function entries(): Promise<Entry[]> {
  const all = await getCollection('entries');
  const byId = new Map(all.map(entry => [entry.id, entry]));
  checkWeeklyReviews(all, byId);
  const successors = new Set<string>();
  for (const snapshot of allSnapshots) {
    const origin = byId.get(snapshot.entryId);
    if (origin?.data.category !== 'weekly' || snapshot.date > (origin.data.cutoff ?? '') ||
        (snapshot.status === 'approved' && origin.data.status !== 'approved')) {
      throw new Error(`Snapshot ${snapshot.entryId} needs its matching weekly issue, cutoff and approval.`);
    }
  }
  for (const forecast of allForecasts) {
    const origin = byId.get(forecast.entryId);
    if (!origin?.data.date || origin.data.category === 'project' || forecast.forecastDate > origin.data.date ||
        (forecast.status === 'approved' && origin.data.status !== 'approved')) {
      throw new Error(`Forecast ${forecast.id} needs its dated originating research and approval.`);
    }
  }
  for (const entry of all) {
    if (entry.data.category !== 'project' && ['theses','forecasts'].includes(entry.id)) {
      throw new Error(`Entry ID ${entry.id} collides with an archive route.`);
    }
    if (entry.data.related.some(id => !byId.has(id) || id === entry.id)) {
      throw new Error(`A related entry for ${entry.id} is missing or points to itself.`);
    }
    const predecessor = entry.data.thesis?.previous;
    if (!predecessor) continue;
    const previous = byId.get(predecessor);
    if (successors.has(predecessor)) throw new Error(`Thesis history forks after ${predecessor}. Link each assessment to its immediate predecessor.`);
    successors.add(predecessor);
    if (!previous?.data.thesis || !entry.data.thesis ||
        previous.data.thesis.reviewDate >= entry.data.thesis.reviewDate ||
        previous.data.thesis.originalDate !== entry.data.thesis.originalDate ||
        (entry.data.status === 'approved' && previous.data.status !== 'approved')) {
      throw new Error(`Invalid predecessor for thesis ${entry.id}: ${predecessor}`);
    }
  }
  return all.filter(entry => canShow(entry.data.status)).sort((a, b) =>
    (b.data.date ?? '').localeCompare(a.data.date ?? '') || a.data.title.localeCompare(b.data.title, 'en-GB'));
}

export function entryUrl(entry: Entry): string {
  const directory = entry.data.category === 'project' ? 'projects' : 'research';
  return href(`/${directory}/${entry.id}/`);
}

export function displayDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'})
    .format(new Date(`${date}T00:00:00Z`));
}

const forecastFiles = import.meta.glob('../data/forecast-evaluations/*.json', {eager: true, import: 'default'});
const snapshotFiles = import.meta.glob('../data/market-snapshots/*.json', {eager: true, import: 'default'});
const allForecasts = Object.entries(forecastFiles).map(([file, raw]) => ({
  ...forecastSchema.parse(raw), id: file.split('/').pop()!.replace(/\.json$/, ''),
})).sort((a, b) => b.forecastDate.localeCompare(a.forecastDate));
const allSnapshots = Object.values(snapshotFiles).map(raw => {
  if (raw && typeof raw === 'object' && 'observationSet' in raw) {
    if (typeof raw.observationSet !== 'string') throw new Error('A snapshot needs a valid observation set ID.');
    return snapshotSchema.parse({...raw, ...observationSet(raw.observationSet)});
  }
  return snapshotSchema.parse(raw);
});
if (new Set(allSnapshots.map(record => record.entryId)).size !== allSnapshots.length) {
  throw new Error('Multiple snapshots refer to the same issue. Keep all of its dated observations in one file.');
}
export const snapshots = allSnapshots.filter(record => canShow(record.status));
const forecasts = allForecasts.filter(record => canShow(record.status));

export async function evaluations() {
  const all = await entries();
  return forecasts.map(record => {
    const source = all.find(entry => entry.id === record.entryId)!;
    const reviews = record.reviews.filter(review => canShow(review.status));
    const latest = reviews.at(-1);
    const legacy = record.assessment !== 'Pending' && record.outcome && record.lessons
      ? [{date: record.reviewDate, assessment: record.assessment, outcome: record.outcome, lessons: record.lessons, sources: record.sources, status: record.status}]
      : [];
    return {
      ...record, source, scheduled: record.reviewDate, reviews: [...legacy, ...reviews],
      assessment: latest?.assessment ?? record.assessment, reviewDate: latest?.date ?? record.reviewDate,
      outcome: latest?.outcome ?? record.outcome, lessons: latest?.lessons ?? record.lessons,
      sources: latest?.sources ?? record.sources, assessmentStatus: latest?.status ?? record.status,
    };
  });
}
