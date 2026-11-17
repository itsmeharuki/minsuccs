import { defineConfig } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { execSync } from "node:child_process";
process.env.PHP_BINARY ||= execSync('php -r "echo PHP_BINARY;"', {
    encoding: "utf8",
}).trim();
process.env.BROWSER_TEST_PASSWORD ||= randomBytes(24).toString("hex");
Object.assign(process.env, {
    APP_ENV: "testing",
    APP_CONFIG_CACHE: resolve("storage/framework/testing/no-config-cache.php"),
    APP_ROUTES_CACHE: resolve("storage/framework/testing/no-route-cache.php"),
    STATAMIC_PRO_ENABLED: "false",
    APP_URL: "http://127.0.0.1:8017",
    DB_CONNECTION: "sqlite",
    DB_DATABASE: resolve("storage/framework/testing/browser-testing.sqlite"),
    CCS_CONTENT_PATH: resolve("storage/framework/testing/browser-cms"),
    CCS_GLOBALS_PATH: resolve("storage/framework/testing/browser-globals"),
    CCS_MEDIA_ROOT: resolve("storage/app/public/browser-test-editorial"),
    CCS_MEDIA_URL: "/storage/browser-test-editorial",
    SESSION_DRIVER: "file",
    CACHE_STORE: "array",
    QUEUE_CONNECTION: "sync",
    BCRYPT_ROUNDS: "4",
    MAIL_MAILER: "log",
    MAIL_LOG_CHANNEL: "browser_mail",
});
export default defineConfig({
    testDir: "./tests/Browser",
    globalSetup: "./tests/Browser/setup.ts",
    fullyParallel: false,
    // Native PHP development server handles one request at a time.
    workers: 1,
    timeout: 45000,
    expect: { timeout: 15000 },
    reporter: [["list"]],
    use: {
        baseURL: "http://127.0.0.1:8017",
        browserName: "chromium",
        channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
        screenshot: "only-on-failure",
        trace: "off",
        actionTimeout: 10000,
    },
    projects: [
        { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
        { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
        {
            name: "small-mobile",
            use: { viewport: { width: 320, height: 740 } },
        },
    ],
    webServer: {
        command: "php artisan serve --host=127.0.0.1 --port=8017 --no-reload",
        url: "http://127.0.0.1:8017/up",
        reuseExistingServer: false,
        timeout: 45000,
        env: process.env as Record<string, string>,
    },
});
