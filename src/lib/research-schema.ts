import { z } from 'astro/zod';

export const dateString = z.iso.date();
export const reviewState = z.enum(['draft', 'approved']);
export const citation = z.object({
  label: z.string().trim().min(1),
  url: z.url({ protocol: /^https?$/ }),
});
const prose = z.string().trim().min(1);
const entryId = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const claimReview = z.object({
  evidence: z.enum(['awaiting-confirmation','owner-confirmed','document-supported','independently-corroborated']),
  approvedOn: dateString.nullable(),
  reference: z.object({title: prose, issuer: prose, date: dateString}).optional(),
});
export const categories = ['weekly', 'long-term', 'sector', 'company', 'forecast', 'project'] as const;
export const categoryNames = {
  weekly: 'Weekly outlooks', 'long-term': 'Long-term outlooks',
  sector: 'Sector research', company: 'Company research',
  forecast: 'Forecast reviews', project: 'Projects',
} as const;
export const singularNames = {
  weekly: 'Weekly outlook', 'long-term': 'Long-term outlook', sector: 'Sector research',
  company: 'Company research', forecast: 'Forecast review', project: 'Project',
} as const;

const thesis = z.object({
  originalDate: dateString, reviewDate: dateString,
  status: z.enum(['Researching', 'Strengthening', 'Unchanged', 'Weakening', 'Invalidated']),
  changes: prose, previous: z.string().regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
}).refine(value => value.reviewDate >= value.originalDate, 'Review precedes the original thesis.');

export const entrySchema = z.object({
  title: prose, summary: prose, category: z.enum(categories), status: reviewState,
  date: dateString.optional(), cutoff: dateString.optional(), updated: dateString.optional(),
  ownerView: z.literal('confirmed').optional(), publishedOn: dateString.optional(),
  releaseHolds: z.array(z.enum(['commentary-attribution','position-disclosure','prospective-forecast'])).default([]),
  horizon: prose.optional(), sources: z.array(citation).default([]), kicker: prose.optional(),
  subject: prose.optional(), period: prose.optional(), featured: z.number().int().positive().optional(),
  thesis: thesis.optional(), related: z.array(entryId).default([]),
  flagshipReview: z.object({
    edition: entryId,
    signal: z.enum(['Baseline','Strengthening','Unchanged','Weakening','Invalidated']),
    assessment: prose, catalyst: prose, invalidation: prose, source: citation,
  }).optional(),
  longTermReview: z.object({
    asOf: dateString.optional(),
    outcome: z.enum(['Baseline', 'Unchanged', 'Changed']),
    previousOutlook: entryId.nullable(),
    currentOutlook: entryId,
    rationale: prose,
    sources: z.array(citation).min(1),
  }).optional(),
  company: z.object({ name: prose, ticker: prose, exchange: prose }).optional(),
  claimReview: claimReview.optional(),
  photoPlacement: z.enum(['portrait','byd','sustainai','roundtable','bloomberg','education','leadership']).optional(),
  commentary: z.object({
    title: prose.nullable(), author: prose.nullable(), date: dateString.nullable(),
    url: citation.shape.url.nullable(),
  }).optional(),
  corrections: z.array(z.object({ date: dateString, description: prose })).default([]),
  disclosure: prose.optional(),
}).superRefine((entry, ctx) => {
  const missing = (key: string, message: string) => ctx.addIssue({code: 'custom', path: [key], message});
  if (entry.category === 'project') {
    if (!entry.subject) missing('subject', 'Supply the project discipline.');
    if (!entry.period) missing('period', 'Describe the period using the available evidence.');
    if (entry.status === 'approved') {
      const review = entry.claimReview;
      if (!review?.approvedOn || review.evidence === 'awaiting-confirmation') missing('claimReview','Approved case studies require the owner’s dated clearance.');
      if (review && ['document-supported','independently-corroborated'].includes(review.evidence) && !review.reference) {
        missing('claimReview','Supply the public-safe document title, issuer and date for the cited evidence.');
      }
    }
  } else {
    for (const key of ['date', 'cutoff', 'horizon'] as const) {
      if (!entry[key]) missing(key, 'Research entries require this field.');
    }
    if (!entry.sources.length) missing('sources', 'Supply the material sources used in the research.');
  }
  if ((entry.category === 'weekly') !== Boolean(entry.longTermReview)) {
    missing('longTermReview', 'Every weekly edition records its review of the long-term outlook.');
  }
  const assessment = entry.longTermReview;
  if (assessment) {
    const { outcome, previousOutlook, currentOutlook } = assessment;
    if ((outcome === 'Baseline') !== (previousOutlook === null) ||
        (outcome === 'Unchanged') !== (previousOutlook === currentOutlook)) {
      missing('longTermReview', 'A baseline has no predecessor. Unchanged keeps the same outlook. Changed links two distinct editions.');
    }
  }
  if (entry.publishedOn && (entry.status !== 'approved' || (entry.date && entry.publishedOn < entry.date))) {
    missing('publishedOn', 'Set the actual first-publication date only for a cleared edition, on or after its issue date.');
  }
  if (entry.status === 'approved' && ['weekly','long-term','sector','company'].includes(entry.category) && !entry.ownerView) {
    missing('ownerView','Confirm that the investment interpretation is Gregor’s before clearing it for release.');
  }
  if (entry.status === 'approved' && entry.releaseHolds.length) missing('releaseHolds','Resolve each recorded publication hold before clearing this entry.');
  if (entry.category === 'sector' && !entry.thesis) missing('thesis', 'Supply the dated thesis assessment.');
  if (entry.category === 'company' && !entry.company) missing('company', 'Supply the company name, ticker and exchange.');
  const editionThrough = entry.updated ?? entry.date;
  if (entry.thesis && (entry.category !== 'sector' || (editionThrough && entry.thesis.reviewDate > editionThrough))) {
    missing('thesis','A sector review needs an assessment date on or before the dated version of the issue.');
  }
  if (editionThrough && entry.cutoff && entry.cutoff > editionThrough) missing('cutoff', 'Data cutoff is after the dated version of the issue.');
  if (entry.date && entry.updated && entry.updated < entry.date) missing('updated', 'Revision predates the original issue.');
  if (entry.corrections.some(c => !entry.date || !entry.updated || c.date > entry.updated || c.date < entry.date)) {
    missing('corrections', 'A correction needs an original issue date and a revision date covering the change.');
  }
  if (entry.status === 'approved' && entry.commentary && Object.values(entry.commentary).some(value => !value)) {
    missing('commentary', 'Publication requires full attribution for the original commentary.');
  }
});

const assessments = ['Confirmed', 'Partially Confirmed', 'Invalidated', 'Inconclusive'] as const;
const assessmentUpdate = z.object({
  date: dateString, assessment: z.enum(assessments), outcome: prose, lessons: prose,
  sources: z.array(citation).min(1), status: reviewState,
});
export const forecastSchema = z.object({
  entryId, forecastDate: dateString, horizon: prose, thesis: prose, confirmation: prose,
  invalidation: prose, indicator: prose, reviewDate: dateString, outcome: prose.nullable(),
  assessment: z.enum(['Pending', ...assessments]),
  lessons: prose.nullable(), status: reviewState,
  sources: z.array(citation).default([]), reviews: z.array(assessmentUpdate).default([]),
}).superRefine((record, ctx) => {
  if (record.reviewDate < record.forecastDate) ctx.addIssue({code:'custom', message:'Review date predates forecast.'});
  if (record.assessment === 'Pending' && (record.outcome || record.lessons)) {
    ctx.addIssue({code:'custom', message:'Record the assessment alongside the outcome and lessons.'});
  }
  let previousReview = record.assessment === 'Pending' ? record.forecastDate : record.reviewDate;
  for (const review of record.reviews) {
    if (review.date < previousReview || (review.status === 'approved' && record.status !== 'approved')) {
      ctx.addIssue({code:'custom', message:'Reviews must be chronological. Approved reviews need an approved originating record.'});
    }
    previousReview = review.date;
  }
  if (record.assessment !== 'Pending' && !(record.outcome && record.lessons && record.sources.length)) {
    ctx.addIssue({code:'custom', message:'A completed evaluation requires the outcome, lessons and dated observations as sources.'});
  }
});

const metric = z.object({
  label: prose, shortLabel: prose, value: z.number(), previousValue: z.number().optional(), unit: prose,
  weeklyChange: z.number().nullable(), changeUnit: z.enum(['%', 'bp', 'pp']).nullable(),
  verification: z.enum(['verified', 'supplied']), sourceLabel: prose, sourceUrl: citation.shape.url,
}).superRefine((metric, ctx) => {
  if ((metric.weeklyChange === null) !== (metric.changeUnit === null)) {
    ctx.addIssue({code:'custom', message:'Supply a weekly change and its unit together.'});
  }
  if (['bp', 'pp'].includes(metric.changeUnit ?? '') && !['%', 'bp'].includes(metric.unit)) {
    ctx.addIssue({code:'custom', message:'Basis-point and percentage-point changes require levels measured in % or bp.'});
  }
  if (metric.previousValue === undefined || metric.weeklyChange === null) return;
  const difference = metric.value - metric.previousValue;
  const percentagePointChange = metric.unit === 'bp' ? difference / 100 : difference;
  const calculated = metric.changeUnit === '%' ? difference / metric.previousValue * 100 :
    percentagePointChange * (metric.changeUnit === 'bp' ? 100 : 1);
  if (!Number.isFinite(calculated) || Math.abs(calculated - metric.weeklyChange) > .005001) {
    ctx.addIssue({code:'custom', message:'Reported change differs from the change in the supplied observations.'});
  }
});
export const observationsSchema = z.object({
  date: dateString, periodStart: dateString,
  metrics: z.array(metric).min(1), note: prose, summary: prose.optional(),
}).superRefine((snapshot, ctx) => {
  if (snapshot.periodStart > snapshot.date) ctx.addIssue({code:'custom', message:'Snapshot period ends before it starts.'});
});
export const snapshotSchema = observationsSchema.safeExtend({entryId, status: reviewState}).superRefine((snapshot, ctx) => {
  if (snapshot.status === 'approved' && snapshot.metrics.some(m => m.verification !== 'verified')) {
    ctx.addIssue({code:'custom', message:'Approved snapshots require verified observations.'});
  }
});
