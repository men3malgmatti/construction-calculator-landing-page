import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const LEGAL = new Set(['privacy', 'terms']);

export default defineConfig({
  site: 'https://xcalculator.app',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  integrations: [
    sitemap({
      // Match each page's canonical URL: /slug/ for calculators, /privacy.html for legal pages.
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, '').slice(1);
        if (path === '') return item;
        item.url = `https://xcalculator.app/${path}${LEGAL.has(path) ? '.html' : '/'}`;
        return item;
      },
    }),
  ],
});
