export const fixedPages = [
  '/', '/research/', '/research/forecasts/', '/research/theses/',
  '/projects/', '/methodology/', '/about/', '/contact/',
];

export function absolute(path: string, site: URL | undefined): string {
  if (!site) throw new Error('Configure the Astro site origin before building discovery files.');
  return new URL(path, site.origin).href;
}

export function xml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
