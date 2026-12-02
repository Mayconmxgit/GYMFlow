
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const variaveis = loadEnv(mode, process.cwd(), 'VITE_');
  const proxy = { '/api': variaveis.VITE_API_PROXY_TARGET || 'http://127.0.0.1:3017' };
  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  };
});
