import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    sveltekit({
      // The app is entirely client-side, so it ships as static files. This
      // also avoids adapter-auto, which would pick a server adapter on Vercel.
      adapter: adapter(),
      // Set BASE_PATH when the site is served from a sub-path, e.g. GitHub
      // Pages at https://<user>.github.io/cv-builder (see .github/workflows/pages.yml).
      paths: {
        base: process.env.BASE_PATH ?? '',
      },
    }),
  ],
});
