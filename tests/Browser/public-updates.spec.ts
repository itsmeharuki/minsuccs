import { test, expect } from "@playwright/test";

test("public update banner links to CMS content above navigation without a footer install button", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    await page.goto("/about");
    const banner = page.getByRole("complementary", { name: "College updates" });
    await expect(banner).toHaveCount(0);
    await expect(page.locator("footer [data-pwa-install]")).toHaveCount(0);

    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/college-overview/, { timeout: 60000 });
    const csrf = (await page.context().cookies()).find(
        (cookie) => cookie.name === "XSRF-TOKEN",
    );
    expect(csrf).toBeTruthy();
    const headers = {
        "X-XSRF-TOKEN": decodeURIComponent(csrf!.value),
        Accept: "application/json",
    };
    const entries: { id: string; kind: string }[] = [];
    for (const kind of ["announcements", "events"]) {
        const response = await page.request.post(
            `/cp/collections/${kind}/entries/default`,
            {
                headers,
                timeout: 60000,
                data: {
                    _blueprint: kind,
                    title: `Synthetic ${kind} ${info.project.name} with a longer title to check narrow screens`,
                    slug: `banner-${kind}-${info.project.name}`,
                    summary: "Synthetic banner verification content.",
                    body: "Synthetic banner verification content.",
                    published: true,
                    audience: "public",
                    is_archived: false,
                    starts_at:
                        kind === "events"
                            ? new Date(Date.now() + 86400000).toISOString()
                            : null,
                },
            },
        );
        expect(response.ok(), await response.text()).toBeTruthy();
        const result = await response.json();
        entries.push({ id: result.data.id, kind });
    }
    await page.goto("/");
    const updates = page.locator(".college-updates");
    await expect(updates.locator(".update-story")).toHaveCount(2);
    for (const heading of await updates.locator("h4").all()) {
        expect(
            await heading.evaluate((node) =>
                parseFloat(getComputedStyle(node).fontSize),
            ),
        ).toBeGreaterThanOrEqual(24);
    }
    await expect(updates.locator(".update-copy p").first()).toContainText(
        "Synthetic banner verification",
    );
    await updates.screenshot({
        path: test.info().outputPath("populated-updates.png"),
    });
    await page.goto("/about");
    await expect(banner).toBeVisible();
    await expect(banner.getByRole("link")).toHaveCount(2);
    await expect(
        banner.locator("svg.lucide-megaphone, svg.lucide-calendar-days"),
    ).toHaveCount(2);
    expect(
        await banner.evaluate(
            (element) => getComputedStyle(element).backgroundImage,
        ),
    ).toContain("linear-gradient");
    expect(
        await banner.evaluate((element) => ({
            loop: getComputedStyle(element).animationIterationCount,
            sheen: getComputedStyle(element, "::before")
                .animationIterationCount,
        })),
    ).toEqual({ loop: "infinite", sheen: "infinite" });
    const updateLink = banner.getByRole("link").first();
    await updateLink.hover();
    await expect(updateLink).toHaveCSS("color", "rgb(50, 27, 8)");
    await expect
        .poll(() =>
            updateLink.evaluate(
                (element) => getComputedStyle(element, "::before").opacity,
            ),
        )
        .toBe("1");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(banner).toHaveCSS("animation-name", "none");
    expect(
        await banner.evaluate(
            (element) => getComputedStyle(element, "::before").animationName,
        ),
    ).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const bannerBounds = await banner.boundingBox();
    const navbarTop = await page
        .locator("header nav")
        .first()
        .evaluate(
            (element) => element.parentElement!.getBoundingClientRect().top,
        );
    expect(bannerBounds!.y + bannerBounds!.height).toBeLessThanOrEqual(
        navbarTop + 1,
    );
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    await page.screenshot({
        path: `test-results/public-updates-${info.project.name}.png`,
    });
    await banner.getByRole("link").first().click();
    await expect(page).toHaveURL(
        new RegExp(`/announcements/banner-announcements-${info.project.name}$`),
    );
    await expect(page.locator("main h1")).toContainText(
        "Synthetic announcements",
    );
    for (const { id, kind } of entries) {
        const response = await page.request.post(
            `/cp/collections/${kind}/entries/actions`,
            {
                headers,
                timeout: 60000,
                data: { action: "delete", selections: [id], values: {} },
            },
        );
        expect(response.ok(), await response.text()).toBeTruthy();
    }
    await page.goto("/about");
    await expect(banner).toHaveCount(0);
});
