# Hosting: Vercel

## Switch the adapter

The template ships with `@astrojs/node`. For Vercel:

```bash
npx astro add vercel
```

This installs `@astrojs/vercel` and replaces the adapter in `astro.config.mjs`:

```js
import vercel from '@astrojs/vercel';
// ...
adapter: vercel(),
```

Remove `@astrojs/node` from `package.json` afterwards.

## Deploy

```bash
npm i -g vercel
vercel link
vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard — every push to `main` deploys.

## Content editing

Edit repository files through GitHub or a local editor. The optional Keystatic
profile runs locally only; do not deploy it to Vercel or configure its OAuth.
Publish the public static build from the reviewed Git revision.

## vercel.json

`vercel.json` in this folder is a minimal starting point — copy it to the site
root if you need custom headers/redirects.
