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
    await expect(page).toHaveURL(
        role === "admin"
            ? /\/cp\/utilities\/college-overview$/
            : "/student/dashboard",
    );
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
test("native CMS renders admin tools and collections", async ({
    page,
}, info) => {
    test.setTimeout(150000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await login(page, "admin");
    const snooze = page.getByRole("button", { name: "Snooze", exact: true });
    await expect(page.locator(".ccs-cms").or(snooze).first()).toBeVisible();
    if (await snooze.isVisible()) await snooze.click();
    await expect(
        page.getByRole("heading", { name: "College overview", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".ccs-cms h1")).toHaveCSS("font-size", "25px");
    await page.screenshot({
        path: `docs/screenshots/cms-${info.project.name}.png`,
        fullPage: true,
    });
    for (const path of [
        "student-directory",
        "academic-audit-log",
        "account-security",
    ]) {
        await page.goto(`/cp/utilities/${path}`);
        await expect(page.locator(".ccs-cms")).toBeVisible();
        await fits(page);
    }
    await page.goto("/cp/utilities/student-directory");
    await page
        .getByRole("searchbox", { name: "Search students" })
        .fill("SYNTHETIC-BROWSER-ONLY");
    await page
        .locator(".ccs-cms")
        .getByRole("button", { name: "Search", exact: true })
        .click();
    await expect(page.locator(".ccs-cms")).toContainText("Synthetic Student");
    for (const kind of [
        "pages",
        "programs",
        "faculty",
        "news",
        "events",
        "gallery",
    ]) {
        await page.goto(`/cp/collections/${kind}/entries/create/default`);
        await expect(
            page.getByRole("textbox", { name: /^Title/ }),
        ).toBeVisible();
        await expect(
            page.getByRole("textbox", { name: /^Body/ }),
        ).toBeVisible();
        await fits(page);
    }
    await page.goto("/cp/collections/announcements/entries/create/default");
    await expect(page.getByRole("textbox", { name: /^Title/ })).toBeVisible();
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/cms-editor-${info.project.name}.png`,
        fullPage: true,
    });
    const slug = `synthetic-browser-${info.project.name}`;
    await page
        .getByRole("textbox", { name: /^Title/ })
        .fill(`Synthetic browser ${info.project.name}`);
    await page
        .getByRole("textbox", { name: /^Short summary/ })
        .fill("Synthetic browser check.");
    await page
        .getByRole("textbox", { name: /^Body/ })
        .fill("Isolated test content.");
    if (info.project.name !== "desktop")
        await page.getByRole("tab", { name: "Sidebar", exact: true }).click();
    await page.getByRole("textbox", { name: /^Slug/ }).fill(slug);
    const saved = page.waitForResponse(
        (r) =>
            r.request().method() === "POST" &&
            r.url().endsWith("/announcements/entries/default"),
    );
    await page.getByRole("button", { name: "Save Draft", exact: true }).click();
    const saveResponse = await saved;
    expect(saveResponse.ok()).toBeTruthy();
    const entryId = (await saveResponse.json()).data.id;
    const publicDraft = await page.request.get(`/announcements/${slug}`);
    expect(publicDraft.status()).toBe(404);
    await page.goto(`/cp/collections/announcements/entries/${entryId}`);
    await page.getByRole("switch", { name: "Published", exact: true }).check();
    const published = page.waitForResponse(
        (r) =>
            r.request().method() === "PATCH" &&
            r.url().endsWith(`/entries/${entryId}`),
    );
    await page
        .getByRole("button", { name: "Save & Publish", exact: true })
        .click();
    expect((await published).ok()).toBeTruthy();
    await page.goto(`/announcements/${slug}`);
    await expect(
        page.getByRole("heading", {
            name: `Synthetic browser ${info.project.name}`,
            exact: true,
        }),
    ).toBeVisible();
    await page.goto(`/cp/collections/announcements/entries/${entryId}`);
    await page
        .getByRole("switch", { name: "Published", exact: true })
        .uncheck();
    const unpublished = page.waitForResponse(
        (r) =>
            r.request().method() === "PATCH" &&
            r.url().endsWith(`/entries/${entryId}`),
    );
    await page
        .getByRole("button", { name: "Save & Unpublish", exact: true })
        .click();
    expect((await unpublished).ok()).toBeTruthy();
    expect((await page.request.get(`/announcements/${slug}`)).status()).toBe(
        404,
    );
    await page.goto("/cp/utilities/academic-audit-log");
    await expect(page.locator(".ccs-cms")).toContainText("content.saved");
    await page.getByRole("button", { name: "User Menu", exact: true }).click();
    await page.getByRole("menuitem", { name: /Log out|Sign out/i }).click();
    await expect(page).toHaveURL("/login");
    await page.goto("/cp/utilities/college-overview");
    await expect(page).toHaveURL("/login");
    expect(errors).toEqual([]);
});
