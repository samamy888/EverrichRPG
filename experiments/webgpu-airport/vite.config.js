import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { readFile } from 'node:fs/promises';

const fromHere = path => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  base: './',
  plugins: [{
    name: 'downloadable-odbl-footprint',
    apply: 'build',
    async generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'exterior/terminal2-main-outline.json',
        source: await readFile(fromHere('./exterior/terminal2-main-outline.json')),
      });
    },
  }],
  build: {
    rollupOptions: {
      input: { game: fromHere('./index.html'), exterior: fromHere('./exterior/index.html') },
    },
  },
});
