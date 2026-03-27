import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
      "/cities": "http://localhost:5000",
      "/places": "http://localhost:5000",
      "/culture": "http://localhost:5000",
      "/chat": "http://localhost:5000",
    },
  },
});
