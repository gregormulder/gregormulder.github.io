import type { Review } from './editorial';

export function isApproved(record: Review) {
  if (!record.approvedOn || !/^\d{4}-\d{2}-\d{2}$/.test(record.approvedOn)) return false;
  const timestamp = Date.parse(`${record.approvedOn}T00:00:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== record.approvedOn) return false;
  if (record.evidence === 'owner-confirmed') return true;
  return ['document-supported', 'independently-corroborated'].includes(record.evidence) && Boolean(record.reference?.title.trim() && record.reference.issuer.trim() && record.reference.date.trim());
}
