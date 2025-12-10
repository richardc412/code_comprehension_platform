import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default {
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  // Set to read .env in project root instead of /frontend
  envDir: "../"
};