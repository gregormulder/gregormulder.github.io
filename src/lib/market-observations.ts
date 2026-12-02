import { observationsSchema } from './research-schema';

const files = import.meta.glob('../data/market-observations/*.json', {eager: true, import: 'default'});

export function observationSet(id: string) {
  const raw = files[`../data/market-observations/${id}.json`];
  if (!raw) throw new Error(`Missing market observation set ${id}.`);
  return observationsSchema.parse(raw);
}
