/** Resolve an application path against the configured GitHub Pages mount. */
export function href(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + '/' + path.replace(/^\/+/, '');
}
