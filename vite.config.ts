import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
    plugins: [
        laravel({
            input: ["resources/js/app.tsx"],
            refresh: true,
            hotFile: process.env.VITE_HOT_FILE,
        }),
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./resources/js", import.meta.url)),
        },
    },
    server: process.env.DOCKER_VITE
        ? {
              host: "0.0.0.0",
              port: 5173,
              strictPort: true,
              origin: "http://127.0.0.1:5174",
              cors: { origin: process.env.APP_URL || "http://127.0.0.1:8080" },
              hmr: { host: "127.0.0.1", clientPort: 5174 },
              watch: {
                  usePolling: true,
                  interval: 250,
                  ignored: ["**/vendor/**", "**/storage/**", "**/.git/**", "**/public/build/**"],
              },
          }
        : undefined,
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    inertia: ["@inertiajs/react"],
                    radix: ["radix-ui"],
                },
            },
        },
    },
});
