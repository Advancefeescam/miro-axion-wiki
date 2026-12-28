import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "android-fastboot": path.resolve(
        import.meta.dirname,
        "node_modules/android-fastboot/dist/fastboot.mjs",
      ),
    },
  },
  build: {
    target: "es2022",
    sourcemap: false,
  },
});
