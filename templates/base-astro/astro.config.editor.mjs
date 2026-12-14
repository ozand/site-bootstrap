// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

// Optional workstation-local editor profile. Do not deploy it to a host.
export default defineConfig({
  output: 'server',
  site: 'https://__SITE_DOMAIN__',
  vite: { css: { postcss: { plugins: [tailwindcss(), autoprefixer()] } } },
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap(),
  ],
  adapter: node({ mode: 'standalone' }),
});
