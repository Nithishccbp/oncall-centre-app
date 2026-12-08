import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// A fresh id per build. It is baked into the app and written to /version.json, so the app can tell when a newer version is live.
const BUILD_ID = String(Date.now());
const versionFile = () => ({
  name: 'version-file',
  generateBundle(this: any) { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: BUILD_ID }) }); },
});

const serviceWorkerFile = () => ({
  name: 'service-worker-file',
  async generateBundle(this: any) {
    const swPath = fileURLToPath(new URL('./src/sw.ts', import.meta.url));
    const source = readFileSync(swPath, 'utf8');
    const result = await transformWithEsbuild(source, swPath, {
      loader: 'ts',
      target: 'es2022',
    });
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: result.code });
  },
});

export default defineConfig({ plugins: [react(), versionFile(), serviceWorkerFile()], define: { __BUILD_ID__: JSON.stringify(BUILD_ID) } });
