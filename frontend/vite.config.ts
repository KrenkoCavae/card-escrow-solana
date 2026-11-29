import { defineConfig } from 'vite';
import { Buffer } from 'buffer';
import path from 'path';

globalThis.Buffer = Buffer;

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      buffer: 'buffer',
      '@noble/hashes/sha3': path.resolve(__dirname, 'node_modules/@noble/hashes/sha3.js'),
    },
  },
  optimizeDeps: {
    include: ['@noble/hashes'],
  },
  build: {
    commonjsOptions: {
      include: [/node_modules/],
    },
  },
});
