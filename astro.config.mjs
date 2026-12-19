// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://syv-pj-mgr.kodexarg.com',
  session: false,
  adapter: cloudflare(),
  redirects: {
    '/': '/cadena-de-mando/personas',
    '/cadena-de-mando': '/cadena-de-mando/personas',
    '/cadena-de-mando/ejercito': '/cadena-de-mando/personas',
    '/cadena-de-mando/plantel': '/cadena-de-mando/ejercitos',
    '/cadena-de-mando/ficha': '/cadena-de-mando/personas',
  },
  integrations: [svelte(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
