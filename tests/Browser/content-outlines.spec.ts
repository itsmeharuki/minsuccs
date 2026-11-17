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

test("empty published collections show labeled placement outlines without fake records", async ({
    page,
}) => {
    test.setTimeout(120000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const kind of [
        "faculty",
        "programs",
        "news",
        "events",
        "announcements",
        "gallery",
    ]) {
        await page.goto(`/${kind}`);
        const outline = page.locator(".content-outlines");
        await expect(outline).toBeVisible();
        await expect(outline).toContainText("Layout outline");
        await expect(outline.locator("a, button")).toHaveCount(0);
        if (!["events", "announcements"].includes(kind))
            await expect(
                page.locator(".content-image-outline").first(),
            ).toBeVisible();
        if (kind === "faculty") {
            for (const [rank, count] of [
                [0, 1],
                [1, 1],
                [2, 9],
            ])
                await expect(
                    page.locator(
                        `.faculty-tier[data-tier="${rank}"] .faculty-outline-slot`,
                    ),
                ).toHaveCount(count);
            await expect(outline).not.toContainText("View profile");
        }
        await fits(page);
        await page.locator("main").screenshot({
            path: test.info().outputPath(`${kind}-outline.png`),
            animations: "disabled",
        });
        await page.goto(`/${kind}?q=outline-no-match`);
        await expect(page.locator(".content-outlines")).toHaveCount(0);
        await expect(
            page.getByRole("heading", { name: "No matching results" }),
        ).toBeVisible();
    }
});

test("CMS navigation exposes Research and Extension on desktop and in the mobile menu", async ({
    page,
}) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const main = page.getByRole("navigation", {
        name: "Main navigation",
        exact: true,
    });
    const desktopNavigationVisible = await main.isVisible();
    const navigation = desktopNavigationVisible
        ? main
        : page.getByRole("navigation", {
              name: "Mobile navigation",
              exact: true,
          });
    if (!desktopNavigationVisible)
        await page
            .getByRole("button", { name: "Open navigation", exact: true })
            .click();
    const link = navigation.getByRole("link", {
        name: "Research & Extension",
        exact: true,
    });
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL("/research-extension");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Research & Extension",
    );
    await expect(page.locator(".research-activity-card").first()).toContainText(
        "PROJECT KUL-AI",
    );
    await fits(page);
    // A full document load supplies the current page's data-page payload after Inertia navigation.
    await page.goto("/research-extension");
    const payload = await page
        .locator("#app")
        .evaluate((node) => JSON.parse(node.getAttribute("data-page")!));
    payload.props.records = { items: [], page: 1, lastPage: 1, total: 0 };
    await page.route(
        "http://127.0.0.1:8017/research-extension",
        async (route) => {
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
        },
    );
    await page.reload();
    const outline = page.getByRole("region", {
        name: "Research and extension layout outline",
    });
    await expect(outline).toBeVisible();
    await expect(outline.locator("a")).toHaveCount(0);
    await fits(page);
    await page
        .locator("main")
        .screenshot({ path: test.info().outputPath("research-outline.png") });
});

test("a faculty result retains missing-photo outlines and suppresses empty tier slots when searching", async ({
    page,
}) => {
    await page.goto("/faculty");
    const payload = await page
        .locator("#app")
        .evaluate((node) => JSON.parse(node.getAttribute("data-page")!));
    payload.props.records = {
        page: 1,
        lastPage: 1,
        total: 1,
        items: [
            {
                kind: "faculty",
                slug: "outline-preview",
                title: "Synthetic faculty",
                position: "Faculty member",
                summary: "",
                body: "",
                image: null,
                images: [],
                publishedAt: null,
                startsAt: null,
                endsAt: null,
                venue: null,
            },
        ],
    };
    await page.route(/\/faculty(?:\?.*)?$/, async (route) => {
        const response = await route.fetch();
        payload.props.search =
            new URL(route.request().url()).searchParams.get("q") ?? "";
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
    await page.goto("/faculty");
    await expect(page.locator(".faculty-outline-slot")).toHaveCount(10);
    await expect(
        page.getByRole("link", { name: /Synthetic faculty/ }),
    ).toContainText("Photo not yet provided");
    await fits(page);
    await page.goto("/faculty?q=Synthetic");
    await expect(page.locator(".faculty-outline-slot")).toHaveCount(0);
    await expect(
        page.getByRole("link", { name: /Synthetic faculty/ }),
    ).toHaveAttribute("href", "/faculty/outline-preview");
    await fits(page);
});
