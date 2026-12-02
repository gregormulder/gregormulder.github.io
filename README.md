# Gregor Mulder · Markets, Research & Selected Work

A static Astro and TypeScript publication for independent market research and selected case studies. This source tree contains the public release candidate. The private editorial workspace holds the complete review archive.

## Build and verify

Use Node 24.15 or newer in the Node 24 series. From this folder run:

```sh
npm ci
npm run check
npm run build
npm run test:static
npm run preview -- --host 127.0.0.1
```

For a GitHub Pages project site, use its origin and base path for both the build and audit. For example, use `SITE_URL=https://example.org BASE_PATH=/portfolio` before each command. The root and repository-path checks also run in GitHub Actions. Set up a custom domain in GitHub Pages settings and the domain owner’s DNS, then enable HTTPS.

## Editorial updates

Prepare weekly notes and proposed changes in the private editorial workspace. Read the last weekly issue and its forecasts, inspect primary releases, confirm the observation dates and recompute changes. Review the long-term outlook every week, including when it is unchanged. Record the uranium flagship assessment, dated evidence, next catalyst and invalidation condition in the weekly template. Save subsequent forecast outcomes and preserve original entries. The six templates cover research, case studies and forecast reviews.

Markdown entries live in `src/content/entries/`. Market observations, bulletins, forecast evaluations and the public profile live in `src/data/`. Use a new permanent filename for each new article. Label academic estimates, simulated portfolios and personal accounts clearly. Any approved supporting file needs its own rights and release clearance.

## Release to GitHub Pages

## Updating the live GitHub Pages site

The live address is https://gregormulder.github.io/. GitHub Pages serves the repository root on `main`. Maintain the approved Astro sources on `site-source`. Develop new weekly editions privately first and preserve the wording, original issue dates and first-publication dates of earlier articles. The founding articles were first published on 2 December 2026.

For a release, start from the current remote `site-source`, reconcile the approved public-source export, and record the real publication date. Run the production build and static audit. In a separate checkout of current `main`, synchronise the generated public files from `dist/`. Preserve `.git`, `.github`, `.nojekyll` and the branch README. Preview the diff before pushing. GitHub Pages builds from that commit. Check the Pages run, public routes and hosted market monitor. The daily Treasury workflow runs from `main` and updates its separate data branch. Credentials and the private editorial materials stay outside both public branches.

London and Hong Kong are matching editorial skyline illustrations. Project plates are subject illustrations. The globe uses public-domain coastline geometry. [Natural Earth terms of use](https://www.naturalearthdata.com/about/terms-of-use/)
