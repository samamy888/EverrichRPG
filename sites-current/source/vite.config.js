import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
// Build the existing 3D game independently to preserve its standalone bundle.
// pack.mjs copies the lightweight lobby to dist/index.html after Vite finishes.
export default defineConfig({build:{rollupOptions:{input:fileURLToPath(new URL('./airport.html',import.meta.url))}}});
