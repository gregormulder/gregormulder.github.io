import { defineConfig } from 'astro/config';

const base = process.env.BASE_PATH || '/';
const site = process.env.SITE_URL || 'https://gregormulder.github.io';
const review = process.env.REVIEW_BUILD === '1';

export default defineConfig({
  site, base, output: 'static', trailingSlash: 'always',
  outDir: review ? './dist-review' : './dist',
  vite: { define: { 'import.meta.env.REVIEW_BUILD': JSON.stringify(review ? '1' : '0') } }
});
