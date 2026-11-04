import { test, expect } from "@playwright/test";

test("account navigation swaps panels smoothly and keeps mobile banner above the form", async ({
    page,
}, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.addInitScript(() => {
        const original = document.startViewTransition.bind(document);
        Object.assign(window, {
            authTransitions: {
                started: 0,
                finished: 0,
                ready: false,
                animation: "",
                error: "",
            },
        });
        document.startViewTransition = (...args) => {
            const state = (window as any).authTransitions;
            state.started++;
            const transition = original(...args);
            transition.ready
                .then(() => {
                    state.ready = true;
                    state.animation = getComputedStyle(
                        document.documentElement,
                        "::view-transition-group(ccs-auth-banner)",
                    ).animationName;
                })
                .catch((error) => {
                    state.error = String(error);
                });
            transition.finished.then(() => state.finished++).catch(() => {});
            return transition;
        };
    });
    await page.goto("/login");
    await expect(page.locator(".auth-form-heading h1")).toBeVisible();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
        release = resolve;
    });
    let requested = false;
    await page.route("**/register", async (route) => {
        requested = true;
        await gate;
        await route.continue();
    });
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await expect.poll(() => requested).toBeTruthy();
    await page.waitForTimeout(400);
    await expect(page.locator("body")).not.toHaveAttribute("data-page-loading");
    release();
    await expect(page).toHaveURL("/register");
    await expect
        .poll(() =>
            page.evaluate(() => (window as any).authTransitions.finished),
        )
        .toBe(1);
    await expect(page.locator(".auth-form-heading h1")).toBeFocused();
    const banner = await page.locator(".auth-identity").boundingBox();
    const form = await page.locator(".auth-form-panel").boundingBox();
    if (info.project.name === "desktop") {
        expect(banner!.x).toBeGreaterThanOrEqual(form!.x + form!.width - 1);
    } else {
        expect(banner!.y).toBeLessThan(form!.y);
        expect(banner!.x).toBe(0);
    }
    const transitionState = await page.evaluate(
        () => (window as any).authTransitions,
    );
    expect(transitionState, JSON.stringify(transitionState)).toMatchObject({
        ready: true,
        error: "",
    });
    expect(transitionState.animation).toContain("ccs-auth-banner");
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/login");
    await expect
        .poll(() =>
            page.evaluate(() => (window as any).authTransitions.finished),
        )
        .toBe(2);
    const returned = await page.locator(".auth-identity").boundingBox();
    expect(returned!.x).toBe(0);
    await expect(page.locator(".auth-form-heading h1")).toBeFocused();
    expect(errors).toEqual([]);
});

test("account links still navigate without view transitions", async ({
    page,
}) => {
    await page.addInitScript(() => {
        Object.defineProperty(document, "startViewTransition", {
            value: undefined,
        });
    });
    await page.goto("/login");
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await expect(page).toHaveURL("/register");
    await expect(page.getByLabel("First name")).toBeVisible();
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/login");
    await expect(page.getByLabel("Email address")).toBeVisible();
});
