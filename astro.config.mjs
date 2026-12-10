// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://syv-pj-mgr.kodexarg.com',
  adapter: cloudflare(),
  integrations: [svelte(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
