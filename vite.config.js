import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// User site served from the domain root (charuhas10.github.io).
export default defineConfig({
  base: "/",
  plugins: [react()],
  // three.js is lazy-loaded in its own chunk (~530 kB min / ~133 kB gzip) after first paint.
  build: { chunkSizeWarningLimit: 600 },
  test: { environment: "node" },
});
