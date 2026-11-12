import { test, expect } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

test("capture actual interfaces for the SIA presentation", async ({
    page,
}, info) => {
    test.skip(
        info.project.name !== "desktop",
        "Presentation screenshots use one desktop capture session.",
    );
    test.setTimeout(180000);
    const directory = "docs/presentation/screenshots";
    mkdirSync(directory, { recursive: true });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("https://connect.facebook.net/**", (route) =>
        route.abort(),
    );
    await page.route("https://www.facebook.com/**", (route) => route.abort());
    const captures: Array<{
        file: string;
        route: string;
        viewport: unknown;
        source: string;
    }> = [];
    async function capture(file: string, route: string) {
        await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
                Array.from(document.images)
                    .filter(
                        (image) =>
                            image.getBoundingClientRect().top < innerHeight,
                    )
                    .map((image) => image.decode().catch(() => {})),
            );
            window.scrollTo(0, 0);
        });
        await expect
            .poll(() =>
                page
                    .locator("body")
                    .evaluate((body) => body.hasAttribute("data-page-loading")),
            )
            .toBeFalsy();
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBeTruthy();
        await page.screenshot({
            path: `${directory}/${file}`,
            animations: "disabled",
        });
        captures.push({
            file,
            route,
            viewport: page.viewportSize(),
            source: "Actual rendered application; isolated demo accounts and database.",
        });
    }
    await page.goto("/");
    await expect(page.locator("main h1")).toBeVisible();
    await capture("public-desktop.png", "/");
    await page.setViewportSize({ width: 390, height: 844 });
    await capture("public-mobile.png", "/");
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    await expect(page.locator("main h1")).toBeVisible();
    await capture("student-dashboard.png", "/student/dashboard");
    // Sign out through the existing application route; do not change a real account.
    await page.goto("/");
    const cookie = (await page.context().cookies()).find(
        (cookie) => cookie.name === "XSRF-TOKEN",
    )!;
    const logout = await page.request.post("/logout", {
        headers: { "X-XSRF-TOKEN": decodeURIComponent(cookie.value) },
    });
    expect(logout.ok()).toBeTruthy();
    await page.context().clearCookies();
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/cp/, { timeout: 45000 });
    await page.goto("/cp/utilities/college-overview");
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    const licensing = page
        .getByRole("dialog")
        .filter({ hasText: "Licensing Alert" });
    if (await licensing.isVisible())
        await licensing.getByRole("button", { name: "Snooze" }).click();
    await expect(
        page.getByRole("heading", { name: "College overview", exact: true }),
    ).toBeVisible();
    await capture("cms-overview.png", "/cp/utilities/college-overview");
    writeFileSync(
        `${directory}/capture-manifest.json`,
        JSON.stringify(
            {
                capturedAt: new Date().toISOString(),
                renderer: "Playwright Chromium",
                content:
                    "Current application code and CMS settings; synthetic protected accounts only.",
                captures,
            },
            null,
            2,
        ) + "\n",
    );
});
