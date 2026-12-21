import { cp, mkdir } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('dist/assets', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('manifest.webmanifest', 'dist/manifest.webmanifest');
await cp('sw.js', 'dist/sw.js');
await cp('icons', 'dist/icons', { recursive: true });
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  target: 'es2022',
  outfile: 'dist/assets/app.js',
  minify: true,
  define: { __TEST__: 'false' },
  logLevel: 'info'
});
