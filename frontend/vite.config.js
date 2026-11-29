import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      usePolling: true,
    },
    proxy: {
      "/guides": "http://92.5.15.174:8000",
      "/generate-email": "http://92.5.15.174:8000",
    },
  },
});
