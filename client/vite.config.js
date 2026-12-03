
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
    plugins: [react(), tailwindcss()],
    envDir: fileURLToPath(new URL('../', import.meta.url)),
    server: {
        host: 'localhost',
        port: 5173,
        strictPort: false,
        proxy: {
            '/api': 'http://localhost:5000'
        }
    }
});
