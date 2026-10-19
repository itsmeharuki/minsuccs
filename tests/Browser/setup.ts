import { execFileSync } from "node:child_process";
import { mkdirSync, closeSync, openSync } from "node:fs";
export default function setup() {
    mkdirSync("storage/framework/testing", { recursive: true });
    closeSync(
        openSync("storage/framework/testing/browser-testing.sqlite", "a"),
    );
    execFileSync(
        process.env.PHP_BINARY || "php",
        ["tests/Browser/fixtures.php"],
        { env: process.env, stdio: "pipe" },
    );
}
