const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

// Load environment variables from .env files. This allows the development
// server port and proxy target to be configured without modifying this file.
// See client/.env.example for details.
require('dotenv').config();

// Determine the development server port and proxy target. When running
// `npm run dev` locally Vite will bind to `devPort` (default 5173) and
// forward API and upload requests to `proxyTarget` (default http://localhost:5000).
const devPort = parseInt(process.env.VITE_DEV_PORT, 10) || 5173;
const proxyTarget = process.env.VITE_PROXY_TARGET || 'http://localhost:5000';

module.exports = defineConfig({
  plugins: [react()],
  server: {
    port: devPort,
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
      },
      // Proxy uploads to the backend so images stored in the server's
      // uploads folder can be requested via the same origin as the client.
      '/uploads': {
        target: proxyTarget,
        changeOrigin: true,
      },
    },
  },
});