import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build' && !env.VITE_CONTACT_EMAIL) {
    throw new Error('Set VITE_CONTACT_EMAIL in .env (or in Cloudflare build settings): the privacy and terms pages show it.');
  }
  return {
  // relative paths only for the single-folder preview build; the real site uses '/'
  base: process.env.RELATIVE_BASE ? './' : '/',
  build: {
    target: 'es2020',
    sourcemap: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
        terms: resolve(import.meta.dirname, 'terms.html'),
        notFound: resolve(import.meta.dirname, '404.html')
      }
    }
  }
  };
});
