import { isApproved } from '../data/profile/evidence';
import { contacts, identity, photographs, story, type Photo, type PhotoPlacement, type Review } from '../data/profile/editorial';
import { isReview } from './content';

export type { PhotoPlacement };
const files = import.meta.glob<string>('/src/assets/approved/{photos/*.{avif,webp},documents/*.pdf}', {
  query: '?url&no-inline', import: 'default', eager: true,
});

const approvedAssetPaths = new Set([
  ...photographs.filter(isApproved).flatMap(photo => photo.variants.map(variant => `/src/assets/approved/photos/${variant.file}`)),
  ...contacts.filter(item => item.kind === 'cv' && isApproved(item)).map(item => `/src/assets/approved/documents/${item.value}`),
]);
for (const path of Object.keys(files)) {
  if (!approvedAssetPaths.has(path)) throw new Error(`Remove the unapproved or unlisted asset from the source directory: ${path}`);
}

function isVisible(record: Review) {
  return record.evidence !== 'private' && (isReview || isApproved(record));
}

function preparePhoto(photo: Photo) {
  const variants = photo.variants.slice().sort((a, b) => a.width - b.width);
  if (!variants.length || !photo.alt.trim() || !photo.caption.trim() || !photo.activity) throw new Error('Approved photograph is missing its caption, context, alternative text or variants.');
  const paths = variants.map(variant => {
    const src = files[`/src/assets/approved/photos/${variant.file}`];
    if (!src || variant.width < 1 || variant.height < 1) throw new Error(`Check approved photograph variant ${variant.file}.`);
    return { ...variant, src };
  });
  const largest = paths[paths.length - 1];
  return { ...photo, src: largest.src, width: largest.width, height: largest.height,
    srcset: paths.map(variant => `${variant.src} ${variant.width}w`).join(', '), sizes: '(max-width: 48rem) 100vw, 40rem' };
}

export function photosFor(placement: PhotoPlacement) {
  return photographs.filter(photo => photo.placement === placement && photo.scope !== 'project' && isApproved(photo)).map(preparePhoto);
}

export function projectPhotos(entryId: string, placement?: PhotoPlacement) {
  return photographs.filter(photo => isApproved(photo) && photo.scope !== 'about' &&
    (photo.entryId ? photo.entryId === entryId : placement !== undefined && photo.placement === placement)).map(preparePhoto);
}

function approvedContact(kind: 'cv' | 'linkedin' | 'email') {
  const value = contacts.find(item => item.kind === kind && isApproved(item))?.value.trim();
  if (!value) return null;
  if (kind === 'cv') {
    const path = files[`/src/assets/approved/documents/${value}`];
    if (!path) throw new Error('The approved public CV PDF is missing.');
    return path;
  }
  if (kind === 'email' && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value)) return `mailto:${value}`;
  if (kind === 'linkedin') {
    const url = new URL(value);
    if (url.protocol === 'https:' && ['linkedin.com', 'www.linkedin.com'].includes(url.hostname) && /^\/in\/[\w%-]+\/?$/.test(url.pathname) && !url.search && !url.hash && !url.username && !url.password && !url.port) return url.href;
  }
  throw new Error(`Check the approved ${kind} contact record.`);
}

export const profileStory = story.filter(isVisible);
export const profileNeedsReview = profileStory.some(section => !isApproved(section)) || [identity.introduction, identity.summary].some(item => isVisible(item) && !isApproved(item));
export const profile = {
  name: identity.name,
  introduction: isVisible(identity.introduction) ? identity.introduction.text : 'Independent writing on financial markets, investment research and capital allocation.',
  aboutSummary: isVisible(identity.summary) ? identity.summary.text : 'This publication brings together market outlooks, research methods and selected analytical work.',
  portrait: photosFor('portrait')[0] ?? null,
  cvUrl: approvedContact('cv'), linkedInUrl: approvedContact('linkedin'), emailUrl: approvedContact('email'),
};
