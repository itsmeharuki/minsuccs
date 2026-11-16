import { test, expect } from "@playwright/test";

test("compact officer tree keeps leadership above officers without mobile overflow", async ({
    page,
}, info) => {
    await page.goto("/its-officers");
    const cards = page.locator(".its-officers-grid .its-officer-card");
    await expect(cards).toHaveCount(10);
    await expect(cards.first().locator(".its-officer-position")).toHaveText(
        "President",
    );
    await expect(cards.nth(1).locator(".its-officer-position")).toHaveText(
        "Vice president",
    );
    await expect(cards.first()).toBeInViewport({ ratio: 1 });
    await expect(cards.nth(1)).toBeInViewport({ ratio: 1 });
    const tiers = page.locator(".its-officers-tree > .its-officers-grid");
    const boxes = await Promise.all(
        (await tiers.all()).map((tier) => tier.boundingBox()),
    );
    for (let index = 1; index < boxes.length; index++) {
        expect(boxes[index]!.y).toBeGreaterThan(
            boxes[index - 1]!.y + boxes[index - 1]!.height,
        );
    }
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    await page.screenshot({
        path: `test-results/officer-grid-${info.project.name}.png`,
        fullPage: true,
    });
});

test("public officer cards and native CMS editing work at every screen size", async ({
    page,
}, info) => {
    test.setTimeout(150000);
    await page.route("https://connect.facebook.net/**", (route) =>
        route.abort(),
    );
    await page.goto("/");
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator(".its-officer-card")).toHaveCount(0);
    if ((page.viewportSize()?.width ?? 1440) < 1024) {
        await page
            .getByRole("button", { name: "Open navigation", exact: true })
            .click();
        await page
            .getByRole("navigation", { name: "Mobile navigation", exact: true })
            .getByRole("link", { name: "ITS officers", exact: true })
            .click();
    } else {
        await page
            .getByRole("navigation", { name: "Main navigation", exact: true })
            .getByRole("link", { name: "ITS officers", exact: true })
            .click();
    }
    await expect(page).toHaveURL("/its-officers");
    const section = page.locator(".its-officers");
    await expect(section.getByRole("heading", { level: 1 })).toHaveText(
        "Information Technology Society officers",
    );
    await expect(section.locator(".its-officer-card")).toHaveCount(10);
    await section.scrollIntoViewIfNeeded();
    await expect
        .poll(() =>
            section
                .locator("img")
                .evaluateAll((images) =>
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
    await section.screenshot({
        path: `test-results/its-officers-${info.project.name}.png`,
        animations: "disabled",
    });
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/cp/);
    await page.goto("/cp/globals/its");
    await page.addLocatorHandler(
        page.getByRole("dialog").filter({ hasText: "Licensing Alert" }),
        async (dialog) => {
            await dialog.getByRole("button", { name: "Snooze" }).click();
        },
    );
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    await expect(
        page.getByText("Show officers page and navigation link", {
            exact: true,
        }),
    ).toBeVisible();
    const values = await page.request.get("/cp/globals/its", {
        headers: {
            "X-Inertia": "true",
            "X-Inertia-Version": await page.evaluate(
                () =>
                    JSON.parse(
                        document
                            .querySelector("#statamic")!
                            .getAttribute("data-page")!,
                    ).version ?? "",
            ),
        },
    });
    const data = (await values.json()).props.values;
    const original = structuredClone(data);
    data.officers = data.officers.slice(0, 3);
    data.officers[0].name = `Synthetic edited ${info.project.name}`;
    const cookie = (await page.context().cookies()).find(
        (cookie) => cookie.name === "XSRF-TOKEN",
    )!;
    const saved = await page.request.patch("/cp/globals/its/variables", {
        data,
        headers: {
            "X-XSRF-TOKEN": decodeURIComponent(cookie.value),
            Accept: "application/json",
        },
    });
    expect(saved.ok()).toBeTruthy();
    await page.goto("/its-officers");
    await expect(section.locator(".its-officer-card")).toHaveCount(3);
    await expect(section).toContainText(
        `Synthetic edited ${info.project.name}`,
    );
    const restored = await page.request.patch("/cp/globals/its/variables", {
        data: original,
        headers: {
            "X-XSRF-TOKEN": decodeURIComponent(cookie.value),
            Accept: "application/json",
        },
    });
    expect(restored.ok()).toBeTruthy();
});

test("officer background meets the footer without empty white space", async ({
    page,
}) => {
    await page.goto("/its-officers");
    await expect(page.locator(".its-officers")).toBeVisible();
    await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect
        .poll(() =>
            page.evaluate(() => {
                const section = document
                    .querySelector(".its-officers")!
                    .getBoundingClientRect();
                const footer = document
                    .querySelector("footer")!
                    .getBoundingClientRect();
                return Math.abs(footer.top - section.bottom);
            }),
        )
        .toBeLessThanOrEqual(1);
    await expect
        .poll(() =>
            page.evaluate(() => {
                const footer = document
                    .querySelector("footer")!
                    .getBoundingClientRect();
                return (
                    document.documentElement.scrollHeight -
                    (footer.bottom + window.scrollY)
                );
            }),
        )
        .toBeLessThanOrEqual(1);
    // A tall viewport must also keep the section background filling the main area.
    await page.setViewportSize({
        width: page.viewportSize()!.width,
        height: 2400,
    });
    await expect
        .poll(() =>
            page.evaluate(() => {
                const section = document
                    .querySelector(".its-officers")!
                    .getBoundingClientRect();
                const footer = document
                    .querySelector("footer")!
                    .getBoundingClientRect();
                return Math.abs(footer.top - section.bottom);
            }),
        )
        .toBeLessThanOrEqual(1);
});
