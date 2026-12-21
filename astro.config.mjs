import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://www.harqheem.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
