/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { precompiledYamlPlugin } from "./vite-plugin-precompiled-yaml";
import { interpretApiDevPlugin } from "./vite-plugin-interpret-api";

export default defineConfig({
  plugins: [react(), tailwindcss(), interpretApiDevPlugin(), precompiledYamlPlugin()],
  build: {
    rollupOptions: {
      output: {
        // Libraries change rarely: keep them cached when only content changes.
        manualChunks: (id) => (id.includes("node_modules") ? "vendor" : undefined),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}", "tests/unit/**/*.test.ts"],
  },
});
