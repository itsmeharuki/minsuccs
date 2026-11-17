import { test, expect, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });

async function fits(page: Page) {
    expect(
        await page.evaluate(
            () =>
                Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth,
                ) <= innerWidth,
        ),
    ).toBeTruthy();
}

async function dismissTrialNotice(page: Page) {
    const notice = page.getByRole("dialog", { name: "Licensing Alert" });
    await notice.waitFor({ state: "visible", timeout: 1500 }).catch(() => {});
    if (await notice.isVisible()) {
        await notice
            .getByRole("button", { name: "Snooze", exact: true })
            .click();
        await expect(notice).toBeHidden();
    }
}

test("faculty hierarchy, programs, editorial news and About content adapt without losing CMS text", async ({
    page,
}) => {
    test.setTimeout(120000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const kind of ["faculty", "programs", "news"]) {
        await page.goto(`/${kind}`);
        const payload = await page
            .locator("#app")
            .evaluate((node) => JSON.parse(node.getAttribute("data-page")!));
        payload.props.records = {
            page: 1,
            lastPage: 1,
            total: 6,
            items: Array.from({ length: 6 }, (_, i) => ({
                kind,
                slug: `ui-preview-${i}`,
                title: `Synthetic ${kind} ${i}: College of Computer Studies`,
                summary:
                    "A published summary with enough detail to check wrapping and readability on smaller devices.",
                body: "Synthetic preview only.",
                publishedAt: "2026-11-01T00:00:00Z",
                startsAt: null,
                endsAt: null,
                venue: null,
                position:
                    i === 0
                        ? "Dean"
                        : i === 1
                          ? "Program Coordinator"
                          : "Faculty member",
                image: i === 3 ? null : payload.props.site.branding.campusImage,
                images: [],
            })),
        };
        await page.route(`http://127.0.0.1:8017/${kind}`, async (route) => {
            const response = await route.fetch();
            const escaped = JSON.stringify(payload)
                .replace(/&/g, "&amp;")
                .replace(/"/g, "&quot;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;");
            await route.fulfill({
                response,
                body: (await response.text()).replace(
                    /data-page="[^"]*"/,
                    `data-page="${escaped}"`,
                ),
            });
        });
        await page.goto(`/${kind}`);
        if (kind === "faculty") {
            await expect(
                page.locator('.faculty-tier[data-tier="0"] .faculty-person'),
            ).toHaveCount(1);
            await expect(
                page.locator('.faculty-tier[data-tier="1"] .faculty-person'),
            ).toHaveCount(1);
            await expect(
                page.locator('.faculty-tier[data-tier="2"] a.faculty-person'),
            ).toHaveCount(4);
            await expect(page.locator("a.faculty-person")).toHaveCount(6);
            await expect(page.locator(".faculty-outline-slot")).toHaveCount(5);
        } else if (kind === "programs") {
            await expect(page.locator(".program-item")).toHaveCount(6);
            await expect(page.locator(".program-link").first()).toHaveAttribute(
                "href",
                "/programs/ui-preview-0",
            );
            await expect(
                page.locator(".program-media .content-image-outline"),
            ).toHaveCount(1);
            const firstProgram = page.locator(".program-link").first();
            await firstProgram.focus();
            await expect(firstProgram).toBeFocused();
            await expect(page.locator(".program-item").first()).toHaveCSS(
                "outline-style",
                "solid",
            );
            await firstProgram.evaluate((node: HTMLElement) => node.blur());
        } else {
            await expect(page.locator(".news-lead")).toHaveCount(1);
            await expect(page.locator(".news-stream .news-story")).toHaveCount(
                5,
            );
            await expect(
                page.locator(".news-story-link").first(),
            ).toHaveAttribute("href", "/news/ui-preview-0");
        }
        await fits(page);
        await page.locator("main").screenshot({
            path: test.info().outputPath(`${kind}.png`),
            animations: "disabled",
        });
        await page.unroute(`http://127.0.0.1:8017/${kind}`);
    }
    await page.goto("/about");
    const original = await page
        .locator("#app")
        .evaluate(
            (node) =>
                JSON.parse(node.getAttribute("data-page")!).props.record
                    .body as string,
        );
    const rendered = await page.locator(".about-sections").innerText();
    // Ignore section numbering/whitespace but preserve every author-supplied line.
    for (const line of original.split(/\r?\n/).filter((line) => line.trim()))
        expect(rendered).toContain(line.trim());
    await fits(page);
    await page.locator("main").screenshot({
        path: test.info().outputPath("about.png"),
        animations: "disabled",
    });
});

test("student and staff workspaces retain usable navigation, filters and forms", async ({
    page,
}) => {
    test.setTimeout(180000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const role of [
        "student",
        "fines",
        "homeroom_treasurer",
        "super_admin",
        "admin",
    ]) {
        await page.context().clearCookies();
        await page.goto("/login");
        await page.getByLabel("Email address").fill(`${role}@example.test`);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).not.toHaveURL(/\/login$/);
        await expect(page.locator("main h1").first()).toBeVisible();
        if (role === "admin") await dismissTrialNotice(page);
        await fits(page);
        await page.screenshot({
            path: test.info().outputPath(`${role}.png`),
            fullPage: true,
            animations: "disabled",
        });
        if (role !== "admin" && page.viewportSize()!.width < 1024) {
            const trigger = page.getByRole("button", {
                name:
                    role === "student"
                        ? "Open portal navigation"
                        : "Open workspace navigation",
                exact: true,
            });
            await trigger.click();
            const drawer = page.getByRole("dialog");
            await expect(drawer).toBeVisible();
            await page.keyboard.press("Tab");
            expect(
                await drawer.evaluate((node) =>
                    node.contains(document.activeElement),
                ),
            ).toBeTruthy();
            await page.keyboard.press("Escape");
            await expect(drawer).toBeHidden();
            await expect(trigger).toBeFocused();
        }
        if (["fines", "homeroom_treasurer"].includes(role)) {
            await page
                .getByRole("link", { name: "Record a fine", exact: true })
                .click();
            const dialog = page.getByRole("dialog", {
                name: "Record a fine",
                exact: true,
            });
            await expect(dialog).toBeVisible();
            await expect(
                dialog.getByLabel("Student number", { exact: true }),
            ).toBeFocused();
            await fits(page);
            await dialog.screenshot({
                path: test.info().outputPath(`${role}-form.png`),
            });
            await page.keyboard.press("Escape");
            await page.goto("/fines/history");
            await expect(
                page.getByRole("heading", {
                    name: "Movement history",
                    exact: true,
                }),
            ).toBeVisible();
            await fits(page);
        }
        if (role === "student") {
            await page.goto("/student/profile");
            await fits(page);
            await page.screenshot({
                path: test.info().outputPath("student-profile.png"),
                fullPage: true,
            });
        }
        if (role === "admin") {
            await page.goto("/cp/collections/news/entries/create/default");
            await dismissTrialNotice(page);
            await expect(
                page.getByRole("textbox", { name: /^Title/ }),
            ).toBeVisible();
            await fits(page);
        }
    }
});

test("research activities and the homepage portrait keep their responsive presentation", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/research-extension");
    const activity = page.locator(".research-activity-card").first();
    await expect(activity).toBeVisible();
    await fits(page);
    await page
        .locator("main")
        .screenshot({ path: test.info().outputPath("research.png") });
    await activity.click();
    await expect(
        page.locator(".public-article-research-extension h1"),
    ).toBeVisible();
    await fits(page);
    await page.goto("/");
    const portrait = page.locator(".home-hero-portrait");
    if (page.viewportSize()!.width >= 768) {
        await expect(portrait).toBeVisible();
        await expect(portrait.locator("img")).toHaveCSS("transform", "none");
        const frame = await portrait.boundingBox();
        const photo = await portrait.locator("img").boundingBox();
        expect(frame).not.toBeNull();
        expect(photo).not.toBeNull();
        expect(photo!.y).toBeGreaterThanOrEqual(frame!.y);
    } else await expect(portrait).toBeHidden();
    await fits(page);
    await page
        .locator(".home-hero")
        .screenshot({ path: test.info().outputPath("home-hero.png") });
});
