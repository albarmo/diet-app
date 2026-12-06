import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import solidPlugin from 'vite-plugin-solid';
import devtools from 'solid-devtools/vite';

/**
 * Emits dist/sw.js from src/pwa/sw.js with the list of files to precache (every bundle output plus
 * public/, minus the social preview image, videos and GIF loops) and a version derived from that list and the worker code,
 * so any change gets a fresh cache. Build only: in dev no service worker is registered.
 */
const serviceWorker = (): Plugin => ({
  name: 'ritme-sw',
  apply: 'build',
  enforce: 'post', // after Vite's HTML plugin, so index.html is in the bundle
  generateBundle(_, bundle) {
    const publicFiles = readdirSync('public', { recursive: true, withFileTypes: true })
      // Videos and GIF loops stay out: ~13 MB of motion. Offline, the still photo under each loop still shows.
      .filter((f) => f.isFile() && f.name !== 'og-image.png' && !/\.(mp4|webm|gif)$/.test(f.name))
      .map((f) => `${f.parentPath.replace(/^public/, '')}/${f.name}`);
    const files = [...Object.keys(bundle).map((f) => `/${f}`), ...publicFiles].sort();
    const template = readFileSync('src/pwa/sw.js', 'utf8');
    const version = createHash('sha256').update(files.join() + template).digest('hex').slice(0, 10);
    const source = template
      .replace('self.__PRECACHE__', JSON.stringify(files))
      .replace('self.__VERSION__', JSON.stringify(version));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source });
  },
});

export default defineConfig(() => {
  return {
    plugins: [devtools(), solidPlugin(), tailwindcss(), serviceWorker()],
    test: { environment: 'node' },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 3000 },
    build: {
      target: 'esnext',
    },
  };
});
