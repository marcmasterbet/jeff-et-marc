import { defineConfig } from 'astro/config';

// Site statique : Vercel le détecte et le publie sans réglage.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
