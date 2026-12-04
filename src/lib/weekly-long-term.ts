import type { Entry } from './content';

/** Check references against the same information set a reader of the weekly issue can see. */
export function checkWeeklyReviews(all: Entry[], byId: Map<string, Entry>) {
  const weekly = all.filter(entry => entry.data.category === 'weekly');
  const outlooks = all.filter(entry => entry.data.category === 'long-term');
  for (const issue of weekly) {
    const review = issue.data.longTermReview;
    if (!review || !issue.data.date || !issue.data.cutoff) {
      throw new Error(`Weekly issue ${issue.id} needs a dated long-term review.`);
    }
    const {date, cutoff, status} = issue.data;
    const reviewCutoff = review.asOf ?? cutoff;
    if (reviewCutoff < cutoff || reviewCutoff > (issue.data.updated ?? date)) throw new Error(`Review date in ${issue.id} must fall between its market cutoff and the dated version of the issue.`);
    const thesisReview = issue.data.flagshipReview;
    if (reviewCutoff >= '2026-12-01' || thesisReview) {
      const assessed = thesisReview && byId.get(thesisReview.edition);
      if (!assessed?.data.thesis || !assessed.data.cutoff || assessed.data.cutoff > reviewCutoff ||
          assessed.data.thesis.reviewDate > reviewCutoff || (status === 'approved' && assessed.data.status !== 'approved')) {
        throw new Error(`Weekly issue ${issue.id} requires a visible, dated flagship thesis assessment.`);
      }
    }
    const visible = (entry: Entry) => status === 'draft' || entry.data.status === 'approved';
    const available = outlooks.filter(entry => visible(entry) && entry.data.date && entry.data.cutoff &&
      entry.data.date <= date && entry.data.cutoff <= reviewCutoff);
    const current = available.find(entry => entry.id === review.currentOutlook);
    const previous = review.previousOutlook ? byId.get(review.previousOutlook) : undefined;
    if (!current?.data.date || (review.previousOutlook && (!previous?.data.date || !available.includes(previous)))) {
      throw new Error(`Long-term review in ${issue.id} needs visible long-term editions available at its cutoff.`);
    }
    const currentDate = current.data.date;
    const earlierWeekly = weekly.some(entry => visible(entry) && entry.data.date! < date);
    const earlierOutlooks = available.filter(entry => entry.data.date! < currentDate);
    if (available.some(entry => entry.data.date! > currentDate)) {
      throw new Error(`Long-term review in ${issue.id} must use the latest available outlook.`);
    }
    if (review.outcome === 'Baseline' && (earlierWeekly || earlierOutlooks.length)) {
      throw new Error(`Long-term review in ${issue.id} must assess the existing outlook.`);
    }
    if (review.outcome === 'Unchanged' && !earlierWeekly && currentDate === date && !earlierOutlooks.length) {
      throw new Error(`Use an opening baseline in ${issue.id} when establishing the first outlook.`);
    }
    if (review.outcome === 'Changed' && (!previous?.data.date || previous.data.date >= currentDate ||
        earlierOutlooks.some(entry => entry.data.date! > previous.data.date!))) {
      throw new Error(`Changed outlook in ${issue.id} must link its immediate predecessor and a newer edition.`);
    }

  }
}

/** Only pass entries visible in the current build so a draft assessment stays local. */
export function weeklyReviewsFor(article: Entry, visible: Entry[]) {
  return visible.flatMap(weekly => {
    const review = weekly.data.longTermReview;
    if (!review) return [];
    if (weekly.id !== article.id && review.currentOutlook !== article.id && review.previousOutlook !== article.id) return [];
    const current = visible.find(entry => entry.id === review.currentOutlook)!;
    const previous = visible.find(entry => entry.id === review.previousOutlook);
    return [{ weekly, review, current, previous }];
  });
}
