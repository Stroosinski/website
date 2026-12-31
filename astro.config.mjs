// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Docelowa domena. Zmienimy/potwierdzimy przy podpinaniu stolmar.co.
const SITE = 'https://stolmar.co';

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // Statyczny build (SSG) - pełny HTML dla SEO/GEO, zero zbędnego JS.
  output: 'static',
  // dawne adresy prototypu prowadzą na właściwe strony (linki były rozsyłane)
  redirects: {
    '/prototyp-2': '/',
    '/en/prototype-2': '/en/',
    '/prototyp-mozliwosci': '/mozliwosci/',
    '/en/prototype-studio': '/en/studio/',
  },
  integrations: [
    react(),
    sitemap({
      // strony robocze nie trafiają do mapy strony
      filter: (page) => !page.includes('/prototyp'),
      i18n: {
        defaultLocale: 'pl',
        locales: { pl: 'pl-PL', en: 'en-US' },
      },
    }),
  ],
  build: {
    // Nazwane pliki CSS/JS zamiast hashy-śmieci - łatwiej debugować.
    assets: '_astro',
  },
});
