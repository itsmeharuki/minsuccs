import { test, expect } from "@playwright/test";

test("public pages, empty states and sign in fit the viewport", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const path of [
        "/",
        "/about",
        "/programs",
        "/faculty",
        "/announcements",
        "/news",
        "/events",
        "/gallery",
        "/contact",
        "/login",
    ]) {
        await page.goto(path);
        await expect(page.locator("main h1")).toBeVisible();
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBeTruthy();
        if (["/", "/announcements", "/news", "/login"].includes(path)) {
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.screenshot({
                path: test
                    .info()
                    .outputPath(
                        `${path === "/" ? "home" : path.slice(1)}-${info.project.name}.png`,
                    ),
                fullPage: true,
            });
        }
    }
    await page.getByLabel("Password", { exact: true }).fill("PreviewOnly123");
    await page
        .getByRole("button", { name: "Show password", exact: true })
        .click();
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
        "type",
        "text",
    );
    await page.goto("/news?q=unmatched-public-search");
    await expect(
        page.getByRole("heading", { name: "No matching results" }),
    ).toBeVisible();
    await page.goto("/");
    const menu = page.getByRole("button", {
        name: "Open navigation",
        exact: true,
    });
    if (await menu.isVisible()) {
        await menu.click();
        const drawer = page.getByRole("dialog");
        await expect(drawer).toBeVisible();
        const box = await drawer.boundingBox();
        expect(box!.width).toBeLessThanOrEqual(
            Math.min(304, page.viewportSize()!.width * 0.86) + 1,
        );
        await expect(
            page.locator("#mobile-navigation a").first(),
        ).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(drawer).toBeHidden();
        await expect(menu).toBeFocused();
    }
    expect(errors).toEqual([]);
});

test("statistics count through intermediate values without replacing the number", async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const section = page.locator("[data-counting]");
    const figures = page.locator(".campus-stat-number");
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute("data-counting", "true");
    const result = await figures.nth(1).evaluate(async (node) => {
        const values = new Set<string>();
        const observer = new MutationObserver(() =>
            values.add(node.textContent ?? ""),
        );
        observer.observe(node, { characterData: true, subtree: true });
        await new Promise((resolve) => setTimeout(resolve, 2600));
        observer.disconnect();
        return {
            changes: values.size,
            connected: node.isConnected,
            final: node.textContent,
            expected: node.parentElement?.getAttribute("aria-label"),
        };
    });
    expect(result.changes).toBeGreaterThan(15);
    expect(result.connected).toBeTruthy();
    expect(result.final).toBe(result.expected);
});
