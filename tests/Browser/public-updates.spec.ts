import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("homepage separates notices from calendar events with readable responsive panels", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const updates = page.locator(".college-updates");
    await expect(
        updates.getByRole("heading", { name: "No announcements yet" }),
    ).toBeVisible();
    await expect(
        updates.getByRole("heading", { name: "No upcoming events" }),
    ).toBeVisible();
    await updates.screenshot({
        path: test.info().outputPath("empty-updates.png"),
        style: "header { visibility: hidden !important; }",
    });

    const payload = await page
        .locator("#app")
        .evaluate((node) => JSON.parse(node.getAttribute("data-page")!));
    for (const kind of ["announcements", "events"]) {
        payload.props[kind] = {
            page: 1,
            lastPage: 1,
            total: 3,
            items: Array.from({ length: 3 }, (_, index) => ({
                kind,
                slug: `layout-${kind}-${index}`,
                title:
                    index === 0
                        ? `Synthetic ${kind}: important information for all College of Computer Studies students`
                        : `Synthetic ${kind} notice ${index + 1}`,
                summary:
                    "Please read the full details and keep up with the latest information from the college.",
                body: "Synthetic layout verification only.",
                publishedAt: "2030-01-01T00:00:00Z",
                // Crosses midnight in Manila to verify the calendar date uses the site timezone.
                startsAt:
                    kind === "events" && index < 2
                        ? "2030-01-14T17:00:00Z"
                        : null,
                endsAt: null,
                venue:
                    kind === "events"
                        ? "College of Computer Studies activity area"
                        : null,
                image:
                    index === 0
                        ? { ...payload.props.site.branding.campusImage }
                        : null,
                images: [],
                position: null,
            })),
        };
    }
    // Render synthetic page props without modifying any CMS content.
    await page.goto("/about");
    let intercepted = false;
    await page.route("http://127.0.0.1:8017/", async (route) => {
        intercepted = true;
        const response = await route.fetch();
        const escaped = JSON.stringify(payload)
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
        const html = await response.text();
        expect(html).toMatch(/data-page="[^"]*"/);
        await route.fulfill({
            response,
            body: html.replace(/data-page="[^"]*"/, `data-page="${escaped}"`),
        });
    });
    await page.goto("/");
    expect(intercepted).toBeTruthy();
    expect(
        await page
            .locator("#app")
            .evaluate(
                (node) =>
                    JSON.parse(node.getAttribute("data-page")!).props
                        .announcements.items.length,
            ),
    ).toBe(3);
    const announcements = updates.getByRole("article", {
        name: "Latest announcements",
    });
    const events = updates.getByRole("article", { name: "Upcoming events" });
    await expect(announcements.locator(".update-story")).toHaveCount(3);
    await expect(events.locator(".update-story")).toHaveCount(3);
    await expect(announcements.locator(".update-cover")).toHaveCount(1);
    await expect(events.locator("img")).toHaveCount(0);
    await expect(events.locator(".update-date")).toHaveCount(2);
    await expect(events.locator(".update-date strong").first()).toHaveText(
        "15",
    );
    await expect(
        announcements.getByRole("link", {
            name: "All announcements",
            exact: true,
        }),
    ).toHaveAttribute("href", "/announcements");
    await expect(
        events.getByRole("link", { name: "All events", exact: true }),
    ).toHaveAttribute("href", "/events");
    await expect(events.locator(".update-story").first()).toHaveAttribute(
        "href",
        "/events/layout-events-0",
    );
    const noticeBounds = (await announcements.boundingBox())!;
    const eventBounds = (await events.boundingBox())!;
    if (page.viewportSize()!.width >= 1024) {
        expect(Math.abs(noticeBounds.y - eventBounds.y)).toBeLessThan(2);
        expect(eventBounds.x).toBeGreaterThan(
            noticeBounds.x + noticeBounds.width,
        );
    } else {
        expect(eventBounds.y).toBeGreaterThan(
            noticeBounds.y + noticeBounds.height,
        );
    }
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    const firstNotice = announcements.locator(".update-story").first();
    await firstNotice.focus();
    await expect(firstNotice).toBeFocused();
    await expect(firstNotice).not.toHaveCSS("outline-style", "none");
    await firstNotice.evaluate((node: HTMLElement) => node.blur());
    await updates.screenshot({
        path: test.info().outputPath("homepage-updates-layout.png"),
        style: "header { visibility: hidden !important; }",
    });
});

test("public update banner links to CMS content above navigation", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    await page.goto("/about");
    const banner = page.getByRole("complementary", { name: "College updates" });
    await expect(banner).toHaveCount(0);
    await expect(page.locator("footer [data-pwa-install]")).toBeHidden();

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
