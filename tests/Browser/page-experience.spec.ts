import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("statistics replay after actual wheel scrolling", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-campus-stat]").first()).toBeAttached();
    const figures = page.locator(".campus-stat-number");
    const targets = await page
        .locator("[data-campus-stat] dd")
        .evaluateAll((nodes) =>
            nodes.map((node) => node.getAttribute("aria-label")!),
        );
    expect(targets.length).toBeGreaterThan(0);
    const index = targets.findIndex(
        (value) => Number(value.replaceAll(",", "")) > 10,
    );
    expect(index).toBeGreaterThanOrEqual(0);
    const number = async () =>
        Number((await figures.nth(index).textContent())!.replaceAll(",", ""));
    for (let cycle = 0; cycle < 2; cycle++) {
        await page.mouse.wheel(0, -20000);
        await expect
            .poll(() => figures.allTextContents())
            .toEqual(targets.map(() => "0"));
        const delta = await page
            .locator("[data-counting]")
            .evaluate(
                (node) =>
                    node.getBoundingClientRect().top -
                    innerHeight / 2 +
                    node.clientHeight / 2,
            );
        await page.mouse.wheel(0, delta);
        await expect(page.locator("[data-counting]")).toHaveAttribute(
            "data-counting",
            "true",
        );
        await expect.poll(number, { intervals: [50, 100] }).toBeGreaterThan(0);
        expect(await number()).toBeLessThan(
            Number(targets[index].replaceAll(",", "")),
        );
        await expect.poll(() => figures.allTextContents()).toEqual(targets);
    }
});

test("navigation skeleton follows the pending request and clears on finish", async ({
    page,
}) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(
        page.getByRole("status", { name: "Page content", exact: true }),
    ).toBeHidden();
    await page.locator("#app main").evaluate((main) => {
        const block = document.createElement("div");
        block.className = "automatic-skeleton-proof";
        block.innerHTML =
            '<h2>New component</h2><p>New text</p><input value="Private field value" />';
        main.prepend(block);
    });
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route("**/about", async (route) => {
        await gate;
        await route.continue();
    });
    if (
        await page
            .getByRole("button", { name: "Open navigation", exact: true })
            .isVisible()
    ) {
        await page
            .getByRole("button", { name: "Open navigation", exact: true })
            .click();
    }
    const link = page
        .getByRole("navigation")
        .getByRole("link", { name: "About CCS", exact: true })
        .filter({ visible: true });
    const click = link.click();
    try {
        await expect(
            page.getByRole("status", { name: "Page content", exact: true }),
        ).toBeVisible();
        const skeleton = page.getByRole("status", {
            name: "Page content",
            exact: true,
        });
        const controls = await skeleton
            .locator('[data-skeleton-kind="control"]')
            .evaluateAll((nodes) =>
                nodes.map((node) => node.getBoundingClientRect().toJSON()),
            );
        const proof = await page
            .locator("#app .automatic-skeleton-proof input")
            .evaluate((node) => node.getBoundingClientRect().toJSON());
        expect(
            controls.some(
                (rect) =>
                    Math.abs(rect.left - proof.left) < 1 &&
                    Math.abs(rect.top - proof.top) < 1 &&
                    Math.abs(rect.width - proof.width) < 1 &&
                    Math.abs(rect.height - proof.height) < 1,
            ),
        ).toBeTruthy();
        await expect(skeleton).toHaveText("");
        await expect(skeleton.locator("input")).toHaveCount(0);
    } finally {
        release();
    }
    await click;
    await expect(page).toHaveURL("/about");
    await expect(
        page.getByRole("status", { name: "Page content", exact: true }),
    ).toBeHidden();
    await expect(page.locator("main")).toHaveAttribute("aria-busy", "false");
    await expect(
        page.locator('[data-scroll-state="visible"]').first(),
    ).toBeVisible();
});

test("scroll motion replays and respects reduced motion", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#app h1")).toBeVisible();
    await expect(page.locator("body")).not.toHaveAttribute("data-page-loading");
    const section = page.locator("main > section").filter({
        has: page.getByRole("heading", { name: "About CCS", exact: true }),
    });
    const block = section.locator(":scope > div").first();
    for (let cycle = 0; cycle < 2; cycle++) {
        await page.mouse.wheel(0, 20000);
        await expect(block).toHaveAttribute("data-scroll-state", "outside");
        const delta = await block.evaluate(
            (node) => node.getBoundingClientRect().top - innerHeight / 2,
        );
        await page.mouse.wheel(0, delta);
        await expect(block).toHaveAttribute("data-scroll-state", "visible");
        await expect
            .poll(
                () =>
                    block.evaluate((node) =>
                        node
                            .getAnimations()
                            .some(
                                (animation) =>
                                    animation.playState === "running",
                            ),
                    ),
                { intervals: [25, 50] },
            )
            .toBeTruthy();
        await block.evaluate((node) =>
            Promise.all(
                node
                    .getAnimations()
                    .map((animation) => animation.finished.catch(() => {})),
            ),
        );
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.mouse.wheel(0, 20000);
    await expect(block).toHaveAttribute("data-scroll-state", "outside");
    await block.scrollIntoViewIfNeeded();
    await expect(block).toHaveAttribute("data-scroll-state", "visible");
    expect(
        await block.evaluate(
            (node) =>
                node
                    .getAnimations()
                    .filter((animation) => animation.playState === "running")
                    .length,
        ),
    ).toBe(0);
});

for (const path of ["/login", "/register"]) {
    test(`pure measured skeleton for ${path}`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator("#app h1")).toBeVisible();
        await expect(page.locator("body")).not.toHaveAttribute(
            "data-page-loading",
        );
        let release!: () => void;
        const gate = new Promise<void>((resolve) => {
            release = resolve;
        });
        await page.route("**/", async (route) => {
            await gate;
            await route.continue();
        });
        const click = page
            .locator('#app a[href="/"]')
            .filter({ visible: true })
            .first()
            .click();
        try {
            const skeleton = page.getByRole("status", {
                name: "Page content",
                exact: true,
            });
            await expect(skeleton).toBeVisible();
            await expect(skeleton).toHaveText("");
            await expect(
                skeleton.locator("button,input,select,textarea,img,svg,form,a"),
            ).toHaveCount(0);
            expect(
                await skeleton.locator(".ccs-real-skeleton").count(),
            ).toBeGreaterThan(0);
            const colors = await skeleton
                .locator(".ccs-real-skeleton")
                .evaluateAll((nodes) => [
                    ...new Set(
                        nodes.map(
                            (node) => getComputedStyle(node).backgroundColor,
                        ),
                    ),
                ]);
            expect(colors).toEqual(["rgb(232, 234, 237)"]);
            expect(
                await skeleton
                    .locator("*")
                    .evaluateAll(
                        (nodes) =>
                            nodes.filter(
                                (node) =>
                                    getComputedStyle(node).backgroundImage !==
                                    "none",
                            ).length,
                    ),
            ).toBe(0);
        } finally {
            release();
        }
        await click;
        await expect(page).toHaveURL("/");
        await expect(page.locator("body")).not.toHaveAttribute(
            "data-page-loading",
        );
    });
}
