import { test, expect } from "@playwright/test";

test("research and extension navigation, sample photo, search and CMS editing work", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    await page.route("https://connect.facebook.net/**", (route) =>
        route.abort(),
    );
    await page.route("https://www.facebook.com/**", (route) => route.abort());
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const mainNav = page.getByRole("navigation", {
        name: "Main navigation",
        exact: true,
    });
    if (await mainNav.isVisible()) {
        await mainNav
            .getByRole("link", { name: "Research & Extension", exact: true })
            .click();
    } else {
        await page
            .getByRole("button", { name: "Open navigation", exact: true })
            .click();
        await page
            .getByRole("navigation", { name: "Mobile navigation", exact: true })
            .getByRole("link", { name: "Research & Extension", exact: true })
            .click();
    }
    await expect(page).toHaveURL("/research-extension");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Research & Extension",
    );
    const card = page.locator(".research-activity-card").first();
    await expect(card).toContainText("PROJECT KUL-AI");
    await expect(card).toContainText(
        "Knowledge and Understanding of AI Tools and Their Uses.",
    );
    await expect
        .poll(() =>
            card
                .locator("img")
                .evaluate(
                    (image: HTMLImageElement) =>
                        image.complete && image.naturalWidth > 0,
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
    await page.screenshot({
        path: `test-results/research-extension-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    await card.click();
    await expect(page).toHaveURL("/research-extension/project-kul-ai");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "PROJECT KUL-AI",
    );
    await expect(page.locator("article img")).toBeVisible();
    await page.goto("/research-extension");
    await page.locator('input[name="q"]').fill("nothing-matches-this");
    await page.locator('input[name="q"]').press("Enter");
    await expect(
        page.getByText("No matching activities", { exact: true }),
    ).toBeVisible();
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/cp/);
    await page.goto("/cp/collections/research-extension");
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    const cookie = (await page.context().cookies()).find(
        (cookie) => cookie.name === "XSRF-TOKEN",
    )!;
    const headers = {
        "X-XSRF-TOKEN": decodeURIComponent(cookie.value),
        Accept: "application/json",
    };
    const slug = `synthetic-browser-${info.project.name}`;
    const created = await page.request.post(
        "/cp/collections/research-extension/entries/default",
        {
            timeout: 30000,
            headers,
            data: {
                _blueprint: "research-extension",
                title: "Synthetic browser research",
                slug,
                summary: "Synthetic browser summary",
                body: "Synthetic report",
                activity_type: "research",
                audience: "public",
                is_archived: false,
                published: true,
            },
        },
    );
    expect(created.ok()).toBeTruthy();
    try {
        await page.goto(`/research-extension/${slug}`);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
            "Synthetic browser research",
        );
        await expect(page.locator("article")).toContainText("Research");
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBeTruthy();
        if (await mainNav.isVisible()) {
            const navBounds = (await mainNav.boundingBox())!;
            const brandBounds = (await page
                .locator(".public-navbar > a")
                .first()
                .boundingBox())!;
            const accountBounds = (await page
                .locator(".public-navbar > div")
                .last()
                .boundingBox())!;
            expect(navBounds.x).toBeGreaterThanOrEqual(
                brandBounds.x + brandBounds.width,
            );
            expect(navBounds.x + navBounds.width).toBeLessThanOrEqual(
                accountBounds.x,
            );
        }
    } finally {
        const data = await created.json();
        const id = data.data?.id ?? data.entry?.id ?? data.id;
        expect(id).toBeTruthy();
        const removed = await page.request.post(
            "/cp/collections/research-extension/entries/actions",
            {
                headers,
                timeout: 30000,
                data: {
                    action: "delete",
                    selections: [id],
                    context: { collection: "research-extension" },
                    values: [],
                },
            },
        );
        expect(removed.ok()).toBeTruthy();
    }
});
