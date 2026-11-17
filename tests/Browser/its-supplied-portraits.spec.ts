import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("supplied officers keep their portraits, editable labels and class privacy on all screen sizes", async ({
    page,
}, info) => {
    test.setTimeout(120000);
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/cp/);
    await page.goto("/cp/globals/its");
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    const original = await page.evaluate(
        () =>
            JSON.parse(
                document.querySelector("#statamic")!.getAttribute("data-page")!,
            ).props.values,
    );
    const rows = JSON.parse(
        readFileSync("resources/its-officers-supplied.json", "utf8"),
    ).officers;
    const cookie = (await page.context().cookies()).find(
        (cookie) => cookie.name === "XSRF-TOKEN",
    )!;
    const headers = {
        "X-XSRF-TOKEN": decodeURIComponent(cookie.value),
        Accept: "application/json",
    };
    try {
        const saved = await page.request.patch("/cp/globals/its/variables", {
            data: {
                ...original,
                enabled: true,
                sample: false,
                officers: rows.map(({ source, sourceIndex, ...row }: any) => ({
                    ...row,
                    photo: [`ccs_media::${row.photo}`],
                })),
            },
            headers,
        });
        expect(saved.ok()).toBeTruthy();
        await page.goto("/its-officers");
        const section = page.locator(".its-officers");
        await expect(section.locator(".its-officer-card")).toHaveCount(22);
        await expect(
            section.getByText("Jay Mark Magbanua", { exact: true }),
        ).toBeVisible();
        await expect(
            section.getByText("Sample officers for preview.", { exact: false }),
        ).toHaveCount(0);
        await expect(
            section.locator('[data-tier="0"] .its-officer-class'),
        ).toHaveCount(0);
        await expect(section.locator('[data-tier="5"]')).toContainText(
            "Anthony Villena",
        );
        const photos = section.locator("img");
        // Load every portrait, including rows below the mobile viewport.
        for (const photo of await photos.all()) {
            await photo.scrollIntoViewIfNeeded();
        }
        await expect
            .poll(() =>
                photos.evaluateAll((images) =>
                    images.every(
                        (image) =>
                            (image as HTMLImageElement).complete &&
                            (image as HTMLImageElement).naturalWidth > 0,
                    ),
                ),
            )
            .toBeTruthy();
        await expect
            .poll(() =>
                page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            )
            .toBeTruthy();
        if (info.project.name === "desktop") {
            const originalViewport = page.viewportSize()!;
            for (const viewport of [
                { width: 1024, height: 768 },
                { width: 1280, height: 720 },
                { width: 1366, height: 768 },
                { width: 1600, height: 900 },
                originalViewport,
            ]) {
                await page.setViewportSize(viewport);
                await page.evaluate(async () => {
                    await document.fonts.ready;
                    window.scrollTo(0, 0);
                });
                // Larger laptop portraits retain the tree and normal page scrolling.
                expect(
                    await photos
                        .first()
                        .evaluate(
                            (image) => image.getBoundingClientRect().width,
                        ),
                ).toBeGreaterThanOrEqual(280);
                expect(
                    await photos
                        .nth(2)
                        .evaluate(
                            (image) => image.getBoundingClientRect().width,
                        ),
                ).toBeGreaterThanOrEqual(200);
                expect(
                    await section
                        .locator("h3")
                        .first()
                        .evaluate((name) => getComputedStyle(name).fontSize),
                ).toBe("17px");
                expect(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                ).toBeTruthy();
                await page.screenshot({
                    path: `test-results/officers-laptop-${viewport.width}x${viewport.height}.png`,
                    fullPage: true,
                    animations: "disabled",
                });
            }
        } else {
            expect(
                await photos
                    .first()
                    .evaluate((image) => image.getBoundingClientRect().width),
            ).toBeGreaterThanOrEqual(200);
            expect(
                await section
                    .locator("h3")
                    .first()
                    .evaluate((name) => getComputedStyle(name).fontSize),
            ).toMatch(/^(16|17)px$/);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
            path: `test-results/supplied-officers-${info.project.name}.png`,
            fullPage: true,
            animations: "disabled",
        });
    } finally {
        const restored = await page.request.patch("/cp/globals/its/variables", {
            data: original,
            headers,
        });
        expect(restored.ok()).toBeTruthy();
    }
});
