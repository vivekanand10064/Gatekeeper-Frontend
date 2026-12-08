import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Local-development proxy only. In production, the reverse proxy routes
// /api/analytics/** and /api/** to the backend services (see README.md).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = {
    '/api/analytics': {
      target: env.VITE_ANALYTICS_PROXY_TARGET || 'http://localhost:8082',
      changeOrigin: true,
    },
    '/api': {
      target: env.VITE_API_PROXY_TARGET || 'http://localhost:8081',
      changeOrigin: true,
    },
  };

  return {
    plugins: [react()],
    server: { host: '0.0.0.0', port: 5173, proxy },
    preview: { host: '0.0.0.0', port: 4173, proxy },
    build: { outDir: 'dist', sourcemap: false },
  };
});
