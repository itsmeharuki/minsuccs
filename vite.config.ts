import { defineConfig } from "vite";
import laravel from "laravel-vite-plugin";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
const appOrigin = new URL(process.env.APP_URL || "http://127.0.0.1:8080");
const devOrigins = [appOrigin.origin];
if (["127.0.0.1", "localhost"].includes(appOrigin.hostname)) {
    const alias = new URL(appOrigin);
    alias.hostname =
        appOrigin.hostname === "localhost" ? "127.0.0.1" : "localhost";
    devOrigins.push(alias.origin);
}
export default defineConfig({
    plugins: [
        laravel({
            input: ["resources/js/app.tsx"],
            refresh: [
                "resources/views/**",
                "public/assets/**",
                "public/images/**",
            ],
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
              cors: { origin: devOrigins },
              hmr: { host: "127.0.0.1", clientPort: 5174 },
              watch: {
                  usePolling: true,
                  interval: 250,
                  ignored: [
                      "**/vendor/**",
                      "**/storage/**",
                      "**/.git/**",
                      "**/public/build/**",
                  ],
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
