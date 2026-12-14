import { cwd } from 'node:process'
import { defineConfig, searchForWorkspaceRoot } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("react-router")) return "chunk-r";
          if (id.includes("react-dom") || id.includes("/react/")) return "chunk-react";
          if (id.includes("@supabase")) return "chunk-a";
          if (id.includes("axios")) return "chunk-h";
          if (id.includes("react-helmet")) return "chunk-meta";
          return "chunk-v";
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
  server: {
    fs: {
      allow: [
        searchForWorkspaceRoot(cwd()),
        String.raw`C:\Users\Student\Downloads\SCHOOL PRESENTATION.mp4`,
        String.raw`C:\Users\Student\Downloads\Lycée Saint Alexandre Sauli de Muhura p4.mp4`,
      ],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
