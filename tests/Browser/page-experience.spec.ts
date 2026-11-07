import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

for (const view of [
    { label: "My profile", path: "profile", surface: "section" },
    { label: "Account settings", path: "settings", surface: "form" },
]) {
    test(`student navigation animates borders and contents together on ${view.path}`, async ({
        page,
    }) => {
        await page.addInitScript(() => {
            const animate = Element.prototype.animate;
            Element.prototype.animate = function (...args) {
                const animation = animate.apply(this, args);
                // Freeze panel entrances mid-transition so border ownership can be inspected.
                if (
                    this.matches(
                        'main section, main form, main [role="alert"]',
                    ) &&
                    parseFloat(getComputedStyle(this).borderTopWidth) > 0
                ) {
                    animation.pause();
                    animation.currentTime = 120;
                }
                return animation;
            };
        });
        await page.goto("/login");
        await page
            .getByLabel("Email address", { exact: true })
            .fill("student@example.test");
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).toHaveURL("/student/dashboard");
        if (
            await page
                .getByRole("button", { name: "Open portal navigation" })
                .isVisible()
        )
            await page
                .getByRole("button", { name: "Open portal navigation" })
                .click();
        if (view.path === "profile") {
            const drawer = page.getByRole("dialog");
            if (await drawer.isVisible())
                await drawer
                    .getByRole("button", { name: "Close", exact: true })
                    .click();
            await page
                .getByRole("button", { name: "Open student account menu" })
                .click();
            await page
                .getByRole("menuitem", { name: view.label, exact: true })
                .click();
        } else {
            await page
                .getByRole("link", { name: view.label, exact: true })
                .filter({ visible: true })
                .click();
        }
        await expect(page).toHaveURL("/student/" + view.path);
        const panel = page
            .locator("#portal-main")
            .locator(view.surface)
            .first();
        await expect(panel).toHaveCSS("border-top-width", "1px");
        await expect
            .poll(() => panel.evaluate((node) => node.getAnimations().length))
            .toBe(1);
        expect(
            await panel.evaluate((node) =>
                Number(node.getAnimations()[0].effect?.getTiming().duration),
            ),
        ).toBe(200);
        await expect
            .poll(() =>
                panel.evaluate(
                    (node) =>
                        node
                            .getAnimations({ subtree: true })
                            .filter(
                                (animation) =>
                                    (animation.effect as KeyframeEffect)
                                        .target !== node,
                            ).length,
                ),
            )
            .toBe(0);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect
            .poll(() =>
                panel.evaluate(
                    (node) => node.getAnimations({ subtree: true }).length,
                ),
            )
            .toBe(0);
    });
}

test("slow student link prefetch does not show a page skeleton", async ({
    page,
}) => {
    await page.goto("/login");
    await page
        .getByLabel("Email address", { exact: true })
        .fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    await expect(page.locator("body")).not.toHaveAttribute("data-page-loading");
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route("**/student/fines", async (route) => {
        await gate;
        await route.continue();
    });
    if (
        await page
            .getByRole("button", { name: "Open portal navigation" })
            .isVisible()
    )
        await page
            .getByRole("button", { name: "Open portal navigation" })
            .click();
    const request = page.waitForRequest(
        (request) =>
            request.url().endsWith("/student/fines") &&
            request.headers().purpose === "prefetch",
    );
    await page
        .getByRole("link", { name: "My fines", exact: true })
        .filter({ visible: true })
        .hover();
    try {
        await request;
        // Hold longer than the skeleton delay to reproduce the original hover flash.
        await page.waitForTimeout(450);
        await expect(
            page.getByRole("status", { name: "Page content", exact: true }),
        ).toBeHidden();
        await expect(page.locator("body")).not.toHaveAttribute(
            "data-page-loading",
        );
        await expect(page).toHaveURL("/student/dashboard");
    } finally {
        release();
    }
});

test("fast navigation and password buttons do not flash a skeleton", async ({
    page,
}) => {
    // Warm both page components so this checks a genuinely fast visit,
    // independently of initial font/image loading or cold module downloads.
    await page.goto("/register");
    await expect(page.locator("main")).not.toHaveAttribute("aria-busy", "true");
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/login");
    await expect(page.locator("main")).not.toHaveAttribute("aria-busy", "true");
    await expect(page.locator("body")).not.toHaveAttribute("data-page-loading");
    // Prepare a real Inertia response before measuring a fast navigation.
    const version = await page
        .locator("#app")
        .evaluate(
            (node) => JSON.parse(node.getAttribute("data-page")!).version,
        );
    const response = await page.request.get("/register", {
        headers: { "X-Inertia": "true", "X-Inertia-Version": version },
    });
    expect(response.status()).toBe(200);
    await page.route("**/register", (route) => route.fulfill({ response }));
    await page.evaluate(() => {
        const state = window as Window & { skeletonChanges: unknown[] };
        state.skeletonChanges = [];
        new MutationObserver((records) => {
            state.skeletonChanges.push(
                ...records.map((record) => ({
                    previous: record.oldValue,
                    current: document.body.getAttribute("data-page-loading"),
                })),
            );
        }).observe(document.body, {
            attributes: true,
            attributeFilter: ["data-page-loading"],
            attributeOldValue: true,
        });
    });
    await page
        .getByLabel("Password", { exact: true })
        .fill("SyntheticPassword123");
    await page
        .getByRole("button", { name: "Show password", exact: true })
        .click();
    await page
        .getByRole("button", { name: "Hide password", exact: true })
        .click();
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await expect(page).toHaveURL("/register");
    await expect(
        page.getByRole("heading", { name: "Sign up", exact: true }),
    ).toBeVisible();
    await expect(page.locator("main")).not.toHaveAttribute("aria-busy", "true");
    // A completed navigation must also cancel any delayed overlay timer.
    await page.waitForTimeout(400);
    expect(
        await page.evaluate(
            () =>
                (window as Window & { skeletonChanges: unknown[] })
                    .skeletonChanges,
        ),
    ).toEqual([]);
});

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
        await expect(skeleton.locator(".ccs-loader-emblem img")).toBeVisible();
        await expect(skeleton).toContainText("Loading");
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

test("initial app boot shows the ITS loader until scripts are ready", async ({
    page,
}, info) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route(
        /(?:\/resources\/js\/app\.tsx|\/build\/assets\/app-[^/]+\.js)(\?.*)?$/,
        async (route) => {
            await gate;
            await route.continue();
        },
    );
    try {
        await page.goto("/", { waitUntil: "commit" });
        const loader = page.getByRole("status", {
            name: "Page content",
            exact: true,
        });
        await expect(loader).toBeVisible();
        const logo = loader.locator("img");
        await expect
            .poll(() =>
                logo.evaluate(
                    (img: HTMLImageElement) =>
                        img.complete && img.naturalWidth > 0,
                ),
            )
            .toBeTruthy();
        await page.screenshot({
            path: `test-results/its-loader-${info.project.name}.png`,
        });
    } finally {
        release();
    }
    await expect(page.locator("body")).not.toHaveAttribute("data-page-loading");
    await expect(page.locator("#app h1")).toBeVisible();
});

for (const path of ["/login", "/register"]) {
    test(`branded loading screen for ${path}`, async ({ page }) => {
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
            await expect(skeleton).toContainText(
                "Information Technology Society",
            );
            await expect(skeleton).toContainText("Loading");
            await expect(skeleton.locator("img")).toHaveAttribute(
                "src",
                /its-logo\.png$/,
            );
            await expect(
                skeleton.locator("button,input,select,textarea,form,a"),
            ).toHaveCount(0);
            expect(
                await skeleton
                    .locator(".ccs-loader-orbit")
                    .evaluate((node) => getComputedStyle(node).animationName),
            ).toBe("ccs-loader-spin");
            await page.emulateMedia({ reducedMotion: "reduce" });
            expect(
                await skeleton
                    .locator(".ccs-loader-orbit")
                    .evaluate((node) => getComputedStyle(node).animationName),
            ).toBe("none");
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
