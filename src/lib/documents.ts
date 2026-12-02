import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCollection } from 'astro:content';
import { supportingDocuments } from '../data/documents';
import { entries } from './content';
import { dateString } from './research-schema';
import { href } from './urls';

const directory = resolve('src/assets/approved/supporting');
const formats: Record<string, string> = {
  pdf: 'application/pdf', csv: 'text/csv',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  odp: 'application/vnd.oasis.opendocument.presentation',
};
const files = new Set(existsSync(directory) ? readdirSync(directory, { withFileTypes: true }).map(file => {
  if (!file.isFile()) throw new Error('Supporting downloads must be regular files inside the approved directory.');
  return file.name;
}) : []);

const documents = supportingDocuments.map(document => {
  const format = document.file.split('.').pop() ?? '';
  if (!/^[a-z0-9][a-z0-9-]*\.[a-z0-9]+$/.test(document.file) || !formats[format] ||
      !document.entryIds.length || !document.entryIds.every(id => /^[a-z0-9][a-z0-9-]*$/.test(id)) ||
      ![document.title, document.source, document.description].every(text => text.trim()) ||
      !dateString.safeParse(document.sourceDate).success || !dateString.safeParse(document.approvedOn).success ||
      document.approvedOn < document.sourceDate) {
    throw new Error('Check the supporting document filename, linked entries, provenance and approval date.');
  }
  if (!files.delete(document.file)) throw new Error('Missing or duplicate approved download: ' + document.file);
  return { ...document, format: format.toUpperCase(), contentType: formats[format],
    path: resolve(directory, document.file), url: href('/documents/' + document.file) };
});
if (files.size) throw new Error('Remove unlisted files from the approved supporting documents directory.');

export function documentsFor(entryId: string) {
  return documents.filter(document => document.entryIds.includes(entryId));
}

export async function visibleDocuments() {
  if (!documents.length) return [];
  const ids = new Set((await getCollection('entries')).map(entry => entry.id));
  for (const document of documents) {
    if (document.entryIds.some(id => !ids.has(id))) throw new Error('Unknown content entry for ' + document.file);
  }
  const visible = new Set((await entries()).map(entry => entry.id));
  return documents.filter(document => document.entryIds.some(id => visible.has(id)));
}
