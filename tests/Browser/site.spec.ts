import { test, expect, type Page } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
test("Laravel super admin stays separate from the single CMS admin", async ({
    page,
}, info) => {
    await login(page, "super_admin");
    await expect(
        page.getByRole("heading", { name: "Overview", exact: true }),
    ).toBeVisible();
    const openedMenu = await openWorkspaceNavigation(page);
    await expect
        .poll(() =>
            page
                .locator(".administration-brand img:visible")
                .evaluate(
                    (element: HTMLImageElement) =>
                        element.complete && element.naturalWidth > 0,
                ),
        )
        .toBeTruthy();
    if (openedMenu) await page.keyboard.press("Escape");
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/super-admin-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    const cp = await page.request.get("/cp");
    expect(cp.status()).toBe(403);
    for (const section of [
        "students",
        "approvals",
        "fines",
        "audit-log",
        "accounts",
        "settings",
    ]) {
        await page.goto(`/super-admin/${section}`);
        await expect(page.locator("main h1")).toBeVisible();
        await fits(page);
    }
    await page.goto("/super-admin/accounts");
    await expect(
        page
            .getByRole("combobox", { name: "Access", exact: true })
            .locator("option"),
    ).toHaveText(["Super admin — Laravel", "Fines staff — Laravel"]);
    await openWorkspaceNavigation(page);
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await login(page, "admin");
    expect((await page.request.get("/super-admin/dashboard")).status()).toBe(
        403,
    );
});

test("fines staff records shared student fines without administrator access", async ({
    page,
}, info) => {
    test.setTimeout(120000);
    await login(page, "fines");
    const violation = `Synthetic fines staff ${info.project.name}`;
    const note = `Internal fines note ${info.project.name}`;
    const openedStaffMenu = await openWorkspaceNavigation(page);
    const staffNav = page.getByRole("navigation", {
        name: "Fines staff navigation",
        exact: true,
    });
    await expect(staffNav.getByRole("link")).toHaveCount(2);
    if (openedStaffMenu) await page.keyboard.press("Escape");
    await expect(page.locator("#fine-dialog")).toBeHidden();
    await expect(
        page.getByLabel("Student number", { exact: true }),
    ).toBeHidden();
    await expect(page.locator("[data-settlement]")).toBeHidden();
    await expect(page.locator('[name="settled_on"]')).toBeDisabled();
    await page
        .getByRole("link", { name: "Record a fine", exact: false })
        .click();
    await expect(
        page.getByLabel("Student number", { exact: true }),
    ).toBeFocused();
    await expect(
        page.getByRole("dialog", { name: "Record a fine", exact: true }),
    ).toBeVisible();
    await page
        .getByLabel("Student number", { exact: true })
        .fill("SYNTHETIC-BROWSER-ONLY");
    await expect(page.locator("[data-student-name]")).toHaveText(
        "Synthetic Student",
    );
    await page.getByLabel("Violation", { exact: true }).fill(violation);
    await page.getByLabel("Amount (₱)", { exact: true }).fill("35.75");
    await page.getByLabel("Staff notes", { exact: false }).fill(note);
    await page
        .getByRole("button", { name: "Record fine", exact: true })
        .click();
    await expect(page.getByRole("status")).toContainText("Fine recorded.");
    await fits(page);
    const row = page.getByRole("row").filter({ hasText: violation });
    await row.getByRole("link", { name: /Edit fine/ }).click();
    await page
        .getByRole("combobox", { name: "Status", exact: true })
        .selectOption("paid");
    await expect(page.locator("[data-settlement]")).toBeVisible();
    await expect(page.locator('[name="settled_on"]')).toBeEnabled();
    await page.screenshot({
        path: `docs/screenshots/fines-modal-${info.project.name}.png`,
    });
    await page
        .getByLabel("Receipt or approval reference", { exact: false })
        .fill(`SYN-${info.project.name}`);
    await page.getByRole("button", { name: "Save fine", exact: true }).click();
    await expect(
        page.getByRole("row").filter({ hasText: violation }),
    ).toContainText("Paid");
    await page
        .getByRole("navigation", { name: "Fine status", exact: true })
        .getByRole("link", { name: "Paid", exact: true })
        .click();
    await page.getByRole("searchbox", { name: "Search fines" }).fill(violation);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/status=paid/);
    await expect(page.locator(".fines-table tbody tr")).toHaveCount(1);
    await expect(page.locator(".fine-row-action a")).toBeVisible();
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/fines-staff-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    for (const path of [
        "/cp",
        "/super-admin/dashboard",
        "/super-admin/accounts",
        "/student/grades",
    ]) {
        expect((await page.request.get(path)).status()).toBe(403);
    }
    await page.goto("/fines/settings");
    await expect(
        page.getByRole("heading", { name: "Account settings", exact: true }),
    ).toBeVisible();
    await fits(page);
    await openWorkspaceNavigation(page);
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await login(page, "admin");
    await page.goto("/cp/utilities/student-fines");
    await expect(
        page.getByRole("row").filter({ hasText: violation }),
    ).toContainText("35.75");
    await page.context().clearCookies();
    await login(page, "super_admin");
    await page.goto("/super-admin/fines");
    await expect(
        page.getByRole("row").filter({ hasText: violation }),
    ).toContainText("Paid");
    await page.context().clearCookies();
    await login(page, "student");
    await page.goto("/student/fines");
    await expect(
        page.getByText(violation, { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await expect(page.locator("body")).not.toContainText(note);
});

test("fines form keeps errors visible and works without enhancement", async ({
    page,
    browser,
}) => {
    await login(page, "fines");
    await page
        .getByRole("link", { name: "Record a fine", exact: false })
        .click();
    await page
        .getByLabel("Student number", { exact: true })
        .fill("UNKNOWN-SYNTHETIC-ID");
    await page
        .getByLabel("Violation", { exact: true })
        .fill("Synthetic validation check");
    await page.getByLabel("Amount (₱)", { exact: true }).fill("12.50");
    await page
        .getByRole("button", { name: "Record fine", exact: true })
        .click();
    await expect(page.getByRole("alert")).toContainText(
        "No student has this student number",
    );
    await expect(
        page.getByLabel("Student number", { exact: true }),
    ).toHaveAttribute("aria-invalid", "true");
    await expect(
        page.getByLabel("Student number", { exact: true }),
    ).toBeFocused();
    await expect(page.getByLabel("Violation", { exact: true })).toHaveValue(
        "Synthetic validation check",
    );
    await expect(
        page.getByRole("button", { name: "Record fine", exact: true }),
    ).toBeEnabled();
    await fits(page);
    const context = await browser.newContext({
        storageState: await page.context().storageState(),
        javaScriptEnabled: false,
    });
    const plainPage = await context.newPage();
    await plainPage.goto("/fines?create=1");
    await expect(
        plainPage.getByRole("heading", { name: "Student fines", exact: true }),
    ).toBeVisible();
    await expect(
        plainPage.getByLabel("Date paid or waived", { exact: true }),
    ).toBeVisible();
    await expect(
        plainPage.getByRole("button", { name: "Record fine", exact: true }),
    ).toBeEnabled();
    await context.close();
});

test("fines modals trap focus, close cleanly and preserve filters", async ({
    page,
}) => {
    await login(page, "fines");
    await page.goto("/fines?status=unpaid&q=Synthetic");
    const trigger = page.getByRole("link", {
        name: "Record a fine",
        exact: false,
    });
    const dialog = page.locator("#fine-dialog");
    await expect(dialog).toBeHidden();
    await trigger.click();
    await expect(dialog).toBeVisible();
    const backdrop = await dialog.evaluate(
        (element) => getComputedStyle(element, "::backdrop").backgroundColor,
    );
    expect(backdrop).toBe("rgba(7, 43, 30, 0.78)");
    expect(
        await page.evaluate(() =>
            document.documentElement.classList.contains("fine-modal-open"),
        ),
    ).toBeTruthy();
    for (let i = 0; i < 12; i++) {
        await page.keyboard.press("Tab");
        expect(
            await dialog.evaluate((element) =>
                element.contains(document.activeElement),
            ),
        ).toBeTruthy();
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page).toHaveURL(/status=unpaid/);
    await expect(page).toHaveURL(/q=Synthetic/);
    await expect(page).not.toHaveURL(/[?&]create=/);
    await trigger.click();
    await dialog.getByRole("link", { name: "Cancel", exact: true }).click();
    await expect(dialog).toBeHidden();
    await trigger.click();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
    await page.goto("/fines/settings");
    await expect(
        page.getByLabel("Current password", { exact: true }),
    ).toBeHidden();
    await page
        .getByRole("link", { name: "Change password", exact: true })
        .click();
    const passwordDialog = page.getByRole("dialog", {
        name: "Change password",
        exact: true,
    });
    await expect(passwordDialog).toBeVisible();
    await expect(
        page.getByLabel("Current password", { exact: true }),
    ).toBeFocused();
    await page
        .getByLabel("Current password", { exact: true })
        .fill("WrongPassword12345");
    await page
        .getByLabel("New password", { exact: true })
        .fill("DifferentSecurePass123456");
    await page
        .getByLabel("Confirm new password", { exact: true })
        .fill("DifferentSecurePass123456");
    await passwordDialog
        .getByRole("button", { name: "Update password", exact: true })
        .click();
    await expect(passwordDialog).toBeVisible();
    await expect(passwordDialog.getByRole("alert")).toBeVisible();
    await passwordDialog
        .getByRole("link", { name: "Close password form" })
        .click();
    await expect(page.locator("#password-dialog")).toBeHidden();
    await fits(page);
});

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
async function openWorkspaceNavigation(page: Page) {
    const trigger = page.getByRole("button", {
        name: /Open (workspace|portal) navigation/,
    });
    if (
        (await trigger.isVisible()) &&
        (await trigger.getAttribute("aria-expanded")) !== "true"
    ) {
        await trigger.click();
        return true;
    }
    return false;
}
async function login(page: Page, role: string) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(`${role}@example.test`);
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(
        role === "student"
            ? "/student/dashboard"
            : role === "super_admin"
              ? "/super-admin/dashboard"
              : role === "fines"
                ? "/fines"
                : /\/cp\/utilities\/college-overview$/,
        { timeout: 20000 },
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
            // Logos may still be decoding when the heading first appears.
            await expect
                .poll(() =>
                    logos.evaluateAll((images) =>
                        images.every(
                            (image) =>
                                image instanceof HTMLImageElement &&
                                image.complete &&
                                image.naturalWidth > 0,
                        ),
                    ),
                )
                .toBeTruthy();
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
            const stats = page.locator("[data-campus-stat]");
            if (await stats.count()) {
                const boxes = await stats.evaluateAll((nodes) =>
                    nodes.slice(0, 3).map((node) => {
                        const { top, width } = node.getBoundingClientRect();
                        return { top, width };
                    }),
                );
                for (const box of boxes) {
                    expect(Math.abs(box.top - boxes[0].top)).toBeLessThan(1);
                    expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(
                        1,
                    );
                }
            }
            const models = page.locator("img[data-hero-models]");
            await expect(models).toBeVisible();
            await expect
                .poll(() =>
                    models.evaluate(
                        (image: HTMLImageElement) =>
                            image.complete && image.naturalWidth > 0,
                    ),
                )
                .toBeTruthy();
            const photoBox = await models.boundingBox();
            const introBox = await page.locator(".hero-rise").boundingBox();
            expect(photoBox).not.toBeNull();
            expect(introBox).not.toBeNull();
            if (info.project.name === "desktop") {
                expect(photoBox!.x).toBeGreaterThanOrEqual(
                    introBox!.x + introBox!.width,
                );
            } else {
                expect(photoBox!.y).toBeGreaterThanOrEqual(
                    introBox!.y + introBox!.height - 8,
                );
            }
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
                animations: "disabled",
            });
        }
        if (path === "/login") {
            await page.screenshot({
                path: `docs/screenshots/login-${info.project.name}.png`,
                fullPage: true,
                animations: "disabled",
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
        animations: "disabled",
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
    await openWorkspaceNavigation(page);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/student/grades");
    await expect(page).toHaveURL("/login");
});
test("admin records a fine and only that student sees it", async ({
    page,
}, info) => {
    test.setTimeout(90000);
    // A regular (non-super) administrator manages fines in the CMS.
    await login(page, "admin");
    await page.goto("/cp/utilities/student-fines");
    const cms = page.locator(".ccs-cms");
    await expect(
        cms.getByRole("heading", { name: "Student fines", exact: true }),
    ).toBeVisible();
    await fits(page);
    const violation = `Synthetic browser fine ${info.project.name}`;
    await cms.getByLabel("Student number").fill("SYNTHETIC-BROWSER-ONLY");
    await cms.getByLabel("Violation").fill(violation);
    await cms.getByLabel("Amount (₱)").fill("25.50");
    await cms.getByRole("button", { name: "Record fine", exact: true }).click();
    await expect(page).toHaveURL(/\/cp\/utilities\/student-fines$/);
    await expect(page.locator(".ccs-cms")).toContainText("Fine recorded.");
    await expect(
        page.locator(".ccs-cms").getByText(violation, { exact: true }),
    ).toBeVisible();
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/cms-fines-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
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
        animations: "disabled",
    });
});
test("CMS creates entries from collection links without overview redirects", async ({
    page,
}, info) => {
    test.setTimeout(240000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
        if (response.status() >= 500)
            errors.push(`${response.status()} ${response.url()}`);
    });
    await login(page, "admin");
    let newsId = "";
    for (const handle of [
        "news",
        "announcements",
        "events",
        "pages",
        "programs",
        "faculty",
        "gallery",
    ]) {
        await page.goto(`/cp/collections/${handle}`);
        await expect(
            page.getByRole("link", {
                name: /Configure Collection|Configure Blueprints|Scaffold Views/,
            }),
        ).toHaveCount(0);
        await page
            .getByRole("link", { name: /^Create Entry/ })
            .or(page.getByRole("button", { name: "Create Entry", exact: true }))
            .first()
            .click();
        await expect(page).toHaveURL(
            new RegExp(`/cp/collections/${handle}/entries/create/default`),
            { timeout: 15000 },
        );
        await expect(
            page.getByRole("link", { name: /Edit Blueprint/ }),
        ).toHaveCount(0);
        const slug = `synthetic-create-${handle}-${info.project.name}`;
        await page
            .getByRole("textbox", { name: /^Title/ })
            .fill(`Synthetic ${handle} ${info.project.name}`);
        await page
            .getByRole("textbox", { name: /^Short summary/ })
            .fill("Isolated collection creation check.");
        await page
            .getByRole("textbox", { name: /^Body/ })
            .fill("Synthetic content for the browser test.");
        if (handle === "events") {
            for (const segment of [
                "Month",
                "Day",
                "Year",
                "Hour",
                "Minute",
                "Second",
            ]) {
                await page
                    .getByRole("spinbutton", { name: segment, exact: true })
                    .press("ArrowUp");
            }
            await expect(
                page.locator('input[type="datetime-local"]').first(),
            ).not.toHaveValue("");
        }
        if (info.project.name !== "desktop")
            await page
                .getByRole("tab", { name: "Sidebar", exact: true })
                .click();
        const slugInput = page.getByRole("textbox", { name: /^Slug/ });
        await expect(slugInput).toHaveValue(
            `synthetic-${handle}-${info.project.name}`,
        );
        await slugInput.fill(slug);
        await slugInput.press("Tab");
        await expect(slugInput).toHaveValue(slug);
        const saved = page.waitForResponse(
            (response) =>
                response.request().method() === "POST" &&
                response
                    .url()
                    .endsWith(`/collections/${handle}/entries/default`),
        );
        await page
            .getByRole("button", { name: "Save Draft", exact: true })
            .click();
        const response = await saved;
        expect(
            response.ok(),
            `${handle}: ${await response.text()}`,
        ).toBeTruthy();
        const entryId = (await response.json()).data.id;
        await expect(page).toHaveURL(
            new RegExp(`/cp/collections/${handle}(?:\\?site=default)?$`),
        );
        await page
            .getByRole("link", {
                name: `Synthetic ${handle} ${info.project.name}`,
                exact: true,
            })
            .click();
        await expect(page).toHaveURL(
            new RegExp(`/cp/collections/${handle}/entries/${entryId}`),
        );
        if (handle === "news") newsId = entryId;
    }
    await page.goto(`/cp/collections/news/entries/${newsId}`);
    await page
        .getByRole("textbox", { name: /^Title/ })
        .fill(`Edited synthetic news ${info.project.name}`);
    await page.getByRole("switch", { name: "Published", exact: true }).check();
    const published = page.waitForResponse(
        (response) =>
            response.request().method() === "PATCH" &&
            response.url().endsWith(`/entries/${newsId}`),
    );
    await page
        .getByRole("button", { name: "Save & Publish", exact: true })
        .click();
    expect((await published).ok()).toBeTruthy();
    await expect(page).toHaveURL(/\/cp\/collections\/news(?:\?site=default)?$/);
    await page.goto(`/news/synthetic-create-news-${info.project.name}`);
    await expect(
        page.getByRole("heading", {
            name: `Edited synthetic news ${info.project.name}`,
            exact: true,
        }),
    ).toBeVisible();
    expect(errors).toEqual([]);
});

test("native CMS renders admin tools and collections", async ({
    page,
}, info) => {
    test.setTimeout(150000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await login(page, "admin");
    await expect(
        page.getByRole("heading", { name: "College overview", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".ccs-cms h1")).toHaveCSS("font-size", "25px");
    await page.screenshot({
        path: `docs/screenshots/cms-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    for (const path of ["student-directory", "account-security"]) {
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
        animations: "disabled",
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
    await page.getByRole("button", { name: "User Menu", exact: true }).click();
    await page.getByRole("menuitem", { name: /Log out|Sign out/i }).click();
    await expect(page).toHaveURL("/login");
    await login(page, "super_admin");
    await page.goto("/super-admin/audit-log");
    await expect(page.locator(".ccs-cms")).toContainText("content.saved");
    await openWorkspaceNavigation(page);
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL("/");
    await page.goto("/cp/utilities/college-overview");
    await expect(page).toHaveURL("/login");
    expect(errors).toEqual([]);
});

test("CMS dashboard links open real editors and unused configuration returns safely", async ({
    page,
}, info) => {
    test.setTimeout(240000);
    const errors: string[] = [];
    page.on("pageerror", (error) => {
        errors.push(error.message);
        console.log(`CMS navigation error: ${error.stack}`);
    });
    page.on("response", (response) => {
        if (response.status() >= 500)
            errors.push(`${response.status()} ${response.url()}`);
    });
    await login(page, "admin");
    for (const [handle, label] of [
        ["pages", "About & pages"],
        ["programs", "Programs"],
        ["faculty", "Faculty"],
        ["announcements", "Announcements"],
        ["news", "News"],
        ["events", "Events"],
        ["gallery", "Gallery"],
    ]) {
        await page.goto("/cp/utilities/college-overview");
        const content = page.getByRole("navigation", {
            name: "Website content",
            exact: true,
        });
        await content
            .getByRole("link", {
                name: new RegExp(
                    `^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
                ),
            })
            .click();
        await expect(page).toHaveURL(new RegExp(`/cp/collections/${handle}$`));
        await expect(page.locator("body")).toContainText("Create Entry");
        await fits(page);
    }
    for (const [slug, label] of [
        ["student-approvals", "Student approvals"],
        ["student-directory", "Student directory"],
        ["student-fines", "Student fines"],
    ]) {
        await page.goto("/cp/utilities/college-overview");
        await page
            .getByRole("navigation", { name: "Student tools", exact: true })
            .getByRole("link", { name: new RegExp(`^${label}`) })
            .click();
        await expect(page).toHaveURL(new RegExp(`/cp/utilities/${slug}$`));
        await expect(
            page.getByRole("heading", { name: label, exact: true }),
        ).toBeVisible();
    }
    await page.goto("/cp/utilities/college-overview");
    if (info.project.name === "desktop") {
        await expect(
            page.getByRole("link", { name: "Blueprints", exact: true }),
        ).toHaveCount(0);
        await expect(
            page.getByRole("link", { name: "Fieldsets", exact: true }),
        ).toHaveCount(0);
        await expect(
            page.getByRole("link", { name: "Utilities", exact: true }),
        ).toHaveCount(0);
        await page
            .locator('a[href$="/cp/collections/news"]')
            .filter({ visible: true })
            .first()
            .click();
        await expect(page).toHaveURL(/\/cp\/collections\/news$/);
        await page
            .getByRole("link", { name: "Overview", exact: true })
            .last()
            .click();
        await expect(
            page.getByRole("heading", {
                name: "College overview",
                exact: true,
            }),
        ).toBeVisible();
    }
    await page.goto("/cp/preferences/nav/default/edit");
    await expect(page).toHaveURL(/\/cp\/utilities\/college-overview$/);
    await expect(
        page.getByRole("heading", { name: "College overview", exact: true }),
    ).toBeVisible();
    await page.goto("/cp/utilities/college-overview");
    await page.screenshot({
        path: `docs/screenshots/cms-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    await page.locator(".cms-home-website").click();
    await expect(page).toHaveURL("/");
    await expect(page.locator("h1")).toBeVisible();
    expect(errors).toEqual([]);
});

test("student registration requires email OTP and administrator approval", async ({
    page,
    browser,
}, info) => {
    test.setTimeout(150000);
    const email = `registration-${info.project.name}@minsu.edu.ph`;
    const studentId = `QA-REG-${info.project.name}`.toUpperCase();
    await page.goto("/login");
    const signInHeight = await page
        .getByLabel("Email address", { exact: true })
        .evaluate((el) => el.getBoundingClientRect().height);
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await expect(page).toHaveURL("/register");
    await expect(
        page.getByRole("heading", { name: "Verify your email", exact: true }),
    ).toHaveCount(0);
    const registrationInputs = page.locator(
        '[data-registration-form] input:not([name="website"])',
    );
    expect(await registrationInputs.count()).toBe(8);
    expect(
        await registrationInputs.evaluateAll(
            (inputs, height) =>
                inputs.every(
                    (input) =>
                        input.getBoundingClientRect().height === height &&
                        !!input.getAttribute("placeholder") &&
                        !!input.parentElement?.querySelector("svg"),
                ),
            signInHeight,
        ),
    ).toBeTruthy();
    const nameColumns = await page
        .locator('[data-registration-row="name"]')
        .evaluate(
            (row) =>
                getComputedStyle(row).gridTemplateColumns.split(" ").length,
        );
    expect(nameColumns).toBe(
        info.project.name === "desktop"
            ? 3
            : info.project.name === "mobile"
              ? 2
              : 1,
    );
    for (const row of ["academic", "password"]) {
        expect(
            await page
                .locator(`[data-registration-row="${row}"]`)
                .evaluate(
                    (el) =>
                        getComputedStyle(el).gridTemplateColumns.split(" ")
                            .length,
                ),
        ).toBe(
            info.project.name === "desktop" ||
                (info.project.name === "mobile" && row === "academic")
                ? 2
                : 1,
        );
    }
    await expect(
        page.getByLabel("Year level", { exact: true }).locator("option"),
    ).toHaveText([
        "Select year",
        "First year",
        "Second year",
        "Third year",
        "Fourth year",
    ]);
    await page.getByLabel("Student ID number", { exact: true }).fill(studentId);
    await page.getByLabel("First name", { exact: true }).fill("Test");
    await page.getByLabel("Last name", { exact: true }).fill("Student");
    await page
        .getByLabel("Middle name (optional)", { exact: true })
        .fill("Browser");
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page.getByLabel("Year level", { exact: true }).selectOption("2");
    await page.getByLabel("Section", { exact: true }).fill("BSIT-2A");
    await page
        .getByLabel("Password", { exact: true })
        .fill("BrowserSecret123456");
    await page
        .getByLabel("Confirm password", { exact: true })
        .fill("BrowserSecret123456");
    await fits(page);
    await page.screenshot({
        path: `docs/screenshots/registration-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    await page.getByRole("button", { name: "Sign up", exact: true }).click();
    await expect(
        page.getByRole("heading", { name: "Verify your email", exact: true }),
    ).toBeVisible();
    await fits(page);
    const mail = readFileSync(
        "storage/framework/testing/browser-mail.log",
        "utf8",
    );
    expect(mail).toContain(`To: ${email}`);
    const code = mail
        .split(`To: ${email}`)
        .at(-1)
        ?.match(/verification code is: (\d{6})/)?.[1];
    expect(code).toBeTruthy();
    await page.getByLabel("Verification code", { exact: true }).fill("000000");
    await page
        .getByRole("button", { name: "Verify email", exact: true })
        .click();
    await expect(
        page.getByText("The verification code is incorrect.", { exact: true }),
    ).toBeVisible();
    await page.getByLabel("Verification code", { exact: true }).fill(code!);
    await page
        .getByRole("button", { name: "Verify email", exact: true })
        .click();
    await expect(
        page.getByRole("heading", {
            name: "Waiting for approval",
            exact: true,
        }),
    ).toBeVisible();
    await page.goto("/login");
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page
        .getByLabel("Password", { exact: true })
        .fill("BrowserSecret123456");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(
        page.getByText("Unable to sign in with those credentials.", {
            exact: true,
        }),
    ).toBeVisible();
    const reviewerContext = await browser.newContext({
        baseURL: "http://127.0.0.1:8017",
        viewport: page.viewportSize()!,
    });
    try {
        const reviewer = await reviewerContext.newPage();

        await login(reviewer, "admin");
        await reviewer.goto("/cp/utilities/student-approvals");
        await expect(reviewer.locator(".ccs-cms")).toContainText(studentId);
        await fits(reviewer);
        await reviewer
            .getByRole("button", { name: `Approve ${studentId}`, exact: true })
            .click();
        await expect(
            reviewer.locator(".ccs-cms").getByRole("status"),
        ).toContainText("Student registration approved.");
        const blocked = await reviewer.request.get(
            "/cp/utilities/administrator-accounts",
            { headers: { Accept: "application/json" }, maxRedirects: 0 },
        );
        expect(blocked.status()).toBe(302);
        expect(blocked.headers().location).toMatch(
            /\/cp\/utilities\/college-overview$/,
        );
        const csrfCookie = (await reviewerContext.cookies()).find(
            (cookie) => cookie.name === "XSRF-TOKEN",
        );
        expect(csrfCookie).toBeDefined();
        expect(
            (
                await reviewer.request.post("/cp/users", {
                    data: {},
                    headers: {
                        Accept: "application/json",
                        "X-XSRF-TOKEN": decodeURIComponent(csrfCookie!.value),
                    },
                })
            ).status(),
        ).toBe(403);
    } finally {
        await reviewerContext.close();
    }
    await page.goto("/register/verify");
    await expect(
        page.getByRole("heading", {
            name: "Registration approved",
            exact: true,
        }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await page.getByLabel("Email address", { exact: true }).fill(email);
    await page
        .getByLabel("Password", { exact: true })
        .fill("BrowserSecret123456");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    await page.goto("/student/profile");
    await expect(page.getByText(studentId, { exact: true })).toBeVisible();
    await expect(page.getByText("BSIT-2A", { exact: true })).toBeVisible();
    expect(
        (await page.request.get("/cp/utilities/student-approvals")).status(),
    ).toBe(403);
});
