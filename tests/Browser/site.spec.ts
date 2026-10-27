import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
const routes = [
    "/",
    "/about",
    "/programs",
    "/faculty",
    "/announcements",
    "/news",
    "/events",
    "/gallery",
    "/contact",
    "/privacy",
    "/accessibility",
    "/login",
];
async function fits(page: Page) {
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
    ).toBeTruthy();
}
async function login(page: Page, role: string) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(`${role}@example.test`);
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(`/${role}/dashboard`);
}
for (const path of routes)
    test(`public route ${path} renders without overflow`, async ({
        page,
    }, info) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const r = await page.goto(path);
        expect(r?.status()).toBe(200);
        await expect(page.locator("h1")).toBeVisible();
        await fits(page);
        expect(errors).toEqual([]);
        if (path === "/" || path === "/login") {
            const logos = page.locator(".brand-emblem:visible");
            expect(await logos.count()).toBeGreaterThanOrEqual(2);
            expect(
                await logos.evaluateAll((images) =>
                    images.every(
                        (image) =>
                            image instanceof HTMLImageElement &&
                            image.complete &&
                            image.naturalWidth > 0,
                    ),
                ),
            ).toBeTruthy();
            await page.evaluate(async () => {
                const photo = new Image();
                photo.src = "/assets/images/campus-background.jpg";
                await photo.decode();
                await document.fonts.ready;
                await new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve)),
                );
            });
        }
        if (path === "/") {
            const hero = page.locator("img[data-campus-photo]");
            await expect(hero).toBeAttached();
            expect(
                await hero.evaluate(
                    (img: HTMLImageElement) =>
                        img.complete &&
                        img.naturalWidth > 0 &&
                        /campus/.test(img.currentSrc),
                ),
            ).toBeTruthy();
            const asset = await page.request.get(
                "/assets/images/campus-background.jpg",
            );
            expect(asset.ok()).toBeTruthy();
            mkdirSync("docs/screenshots", { recursive: true });
            await page.screenshot({
                path: `docs/screenshots/home-${info.project.name}.png`,
                fullPage: true,
            });
        }
        if (path === "/login") {
            await page.screenshot({
                path: `docs/screenshots/login-${info.project.name}.png`,
                fullPage: true,
            });
        }
    });
test("mobile public navigation opens and navigates", async ({ page }, info) => {
    test.skip(
        info.project.name === "desktop",
        "Desktop uses inline navigation",
    );
    await page.goto("/");
    await page
        .getByRole("button", { name: "Open navigation", exact: true })
        .click();
    await page
        .getByRole("navigation", { name: "Mobile navigation" })
        .getByRole("link", { name: "Announcements", exact: true })
        .click();
    await expect(page).toHaveURL("/announcements");
    await fits(page);
});
test("student portal protects grades and supports sign out", async ({
    page,
}, info) => {
    await login(page, "student");
    await expect(
        page.getByRole("heading", { name: "Hello, Synthetic." }),
    ).toBeVisible();
    await page.screenshot({
        path: `docs/screenshots/student-${info.project.name}.png`,
        fullPage: true,
    });
    for (const path of [
        "grades",
        "fines",
        "announcements",
        "events",
        "profile",
        "settings",
    ]) {
        await page.goto(`/student/${path}`);
        await expect(page.locator("h1")).toBeVisible();
        await fits(page);
    }
    await page.goto("/student/grades");
    await expect(page.getByText("No released grades yet")).toBeVisible();
    const r = await page.request.get("/admin/dashboard");
    expect(r.status()).toBe(403);
    if (info.project.name !== "desktop")
        await page
            .getByRole("button", { name: "Open portal navigation" })
            .click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/student/grades");
    await expect(page).toHaveURL("/login");
});
test("admin records a fine and only that student sees it", async ({
    page,
}, info) => {
    await login(page, "admin");
    await page.goto("/admin/fines");
    await expect(page.locator("h1")).toHaveText("Fines");
    await fits(page);
    await page.getByRole("link", { name: "Record fine" }).click();
    await expect(page).toHaveURL("/admin/fines/create");
    await fits(page);
    const violation = `Synthetic browser fine ${info.project.name}`;
    await page.getByLabel("Student number").fill("SYNTHETIC-BROWSER-ONLY");
    await page.getByLabel("Violation").fill(violation);
    await page.getByLabel("Amount (₱)").fill("25.50");
    await page.getByRole("button", { name: "Save fine" }).click();
    await expect(page).toHaveURL("/admin/fines");
    await expect(page.getByText("Fine recorded.")).toBeVisible();
    await expect(
        page.getByText(violation, { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/admin-fines-${info.project.name}.png`,
        fullPage: true,
    });
    await page.context().clearCookies();
    await login(page, "student");
    await expect(page.getByRole("heading", { name: "My fines" })).toBeVisible();
    await page.goto("/student/fines");
    await expect(
        page.getByText(violation, { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/student-fines-${info.project.name}.png`,
        fullPage: true,
    });
});
test("admin can save draft and explicitly publish targeted content", async ({
    page,
}, info) => {
    await login(page, "admin");
    await page.screenshot({
        path: `docs/screenshots/admin-${info.project.name}.png`,
        fullPage: true,
    });
    await page.goto("/admin/announcements/create");
    await fits(page);
    const title = `Synthetic browser notice ${info.project.name}`;
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page
        .getByLabel("Short summary")
        .fill("Synthetic test content for automated verification.");
    await page
        .getByRole("textbox", { name: /^Body/ })
        .fill(
            "This notice is synthetic and exists only in the isolated browser test database.",
        );
    await page.getByRole("button", { name: "Save content" }).click();
    await expect(page).toHaveURL("/admin/announcements");
    await expect(
        page.getByText("Content saved.", { exact: false }),
    ).toBeVisible();
    await page.getByRole("link", { name: title, exact: true }).click();
    await page
        .getByRole("combobox", { name: "Status", exact: true })
        .selectOption("published");
    await page
        .getByRole("combobox", { name: "Audience", exact: true })
        .selectOption("students");
    await page.getByLabel("Release date & time").fill("2025-01-01T12:00");
    await page.getByRole("button", { name: "Save content" }).click();
    await expect(
        page.getByText("Confirm publication", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirm & save" }).click();
    await expect(page).toHaveURL("/admin/announcements");
    await page.goto("/announcements");
    await expect(page.getByText(title, { exact: true })).toHaveCount(0);
    await page.goto("/admin/audit-logs");
    await expect(
        page.getByText("content.created", { exact: true }).first(),
    ).toBeVisible();
    await fits(page);
});
