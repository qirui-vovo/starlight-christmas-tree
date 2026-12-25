import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { viteSingleFile } from '../node_modules/vite-plugin-singlefile/dist/esm/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

export default {
  root: __dirname,
  base: './',
  plugins: [viteSingleFile()],
  resolve: {
    alias: {
      three: path.resolve(rootDir, 'node_modules/three'),
    },
  },
  build: {
    outDir: path.resolve(rootDir, 'dist/antigravity'),
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    minify: 'esbuild',
  },
};
