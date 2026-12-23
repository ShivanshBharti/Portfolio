import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  // Relative, so the site works whatever the repository (and so its address) is called.
  base: "./",
  plugins: [react()],
});
