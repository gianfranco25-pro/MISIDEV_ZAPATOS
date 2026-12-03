import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://misidev.pe',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto'
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp'
    }
  }
});
