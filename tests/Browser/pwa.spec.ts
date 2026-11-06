import { test, expect } from "@playwright/test";
import { createECDH } from "node:crypto";

for (const brave of [true, false]) {
    test(`push registration failure explains ${brave ? "Brave settings" : "browser recovery"} and never saves a device`, async ({
        page,
    }) => {
        const key = createECDH("prime256v1")
            .generateKeys()
            .toString("base64url");
        await page.addInitScript(
            ({ brave }) => {
                Object.defineProperty(navigator, "brave", {
                    value: brave ? { isBrave: async () => true } : undefined,
                    configurable: true,
                });
                Object.defineProperty(Notification, "permission", {
                    get: () => "granted",
                    configurable: true,
                });
                Notification.requestPermission = async () => {
                    throw new Error(
                        "Already-granted permission must not be requested again",
                    );
                };
                PushManager.prototype.getSubscription = async () => null;
                PushManager.prototype.subscribe = async () => {
                    throw new DOMException(
                        "Registration failed - push service error",
                        "AbortError",
                    );
                };
            },
            { brave },
        );
        let saved = false;
        page.on("request", (request) => {
            if (
                request.url().endsWith("/notifications/subscription") &&
                request.method() === "POST"
            )
                saved = true;
        });
        await page.goto("/login");
        await page.getByLabel("Email address").fill("student@example.test");
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).toHaveURL("/student/dashboard");
        // Supply only a disposable public key to this isolated rendered page.
        // The browser provider is mocked to fail before any server write.
        await page.context().route("**/notifications", async (route) => {
            const response = await route.fetch();
            await route.fulfill({
                response,
                body: (await response.text()).replace(
                    /data-public-key="[^"]*"/,
                    `data-public-key="${key}"`,
                ),
            });
        });
        await page.goto("/notifications");
        await expect(page.locator("[data-push-panel]")).toHaveAttribute(
            "data-public-key",
            key,
        );
        const enable = page.getByRole("button", {
            name: "Enable notifications",
        });
        await expect(enable).toBeEnabled();
        await enable.click();
        await expect(page.locator("[data-push-status]")).toContainText(
            brave ? "brave://settings/privacy" : "push-messaging settings",
        );
        await expect(page.locator("[data-push-status]")).toContainText(
            "No device was registered.",
        );
        await expect(enable).toBeEnabled();
        await expect(
            page.getByRole("button", { name: "Disable on this browser" }),
        ).toBeDisabled();
        expect(saved).toBe(false);
    });
}

test("manifest and root worker provide a generic offline fallback without private caches", async ({
    page,
    context,
}) => {
    await page.goto("/");
    const manifest = await (
        await page.request.get("/assets/pwa/manifest.webmanifest")
    ).json();
    expect(manifest.display).toBe("standalone");
    expect(
        manifest.icons.map((icon: { sizes: string }) => icon.sizes),
    ).toContain("512x512");
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
        "href",
        "/assets/pwa/manifest.webmanifest",
    );
    await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
    });
    await page.reload();
    await expect
        .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
        .toBe(true);
    const cached = await page.evaluate(async () => {
        const names = await caches.keys();
        const entries: string[] = [];
        for (const name of names) {
            const cache = await caches.open(name);
            entries.push(
                ...(await cache.keys()).map(
                    (request) => new URL(request.url).pathname,
                ),
            );
        }
        return entries.sort();
    });
    expect(cached).toEqual([
        "/assets/pwa/icon-192.png",
        "/assets/pwa/icon-512.png",
        "/assets/pwa/offline.html",
    ]);
    await context.setOffline(true);
    await page.goto("/student/grades");
    await expect(
        page.getByRole("heading", { name: "You're offline" }),
    ).toBeVisible();
    await expect(
        page.getByText("Private records are available online only."),
    ).toBeVisible();
    await context.setOffline(false);
});

test("student sees opt-in controls and install guidance without an automatic permission prompt", async ({
    page,
}) => {
    await page.addInitScript(() => {
        const state = window as Window & { pushPermissionCalls: number };
        state.pushPermissionCalls = 0;
        Notification.requestPermission = async () => {
            state.pushPermissionCalls++;
            return "denied";
        };
    });
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    await page
        .getByRole("link", { name: "Notifications", exact: true })
        .click();
    await expect(
        page.getByRole("heading", { name: "App & notifications" }),
    ).toBeVisible();
    await expect(
        page.getByText("Add to Home Screen", { exact: false }),
    ).toBeVisible();
    await expect(
        page.getByRole("button", { name: "Enable notifications" }),
    ).toBeVisible();
    await expect(
        page.getByRole("heading", { name: "Notify students" }),
    ).toHaveCount(0);
    expect(
        await page.evaluate(
            () =>
                (window as Window & { pushPermissionCalls: number })
                    .pushPermissionCalls,
        ),
    ).toBe(0);
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBe(true);
});

test("administrator sees scheduling and confirmation controls on narrow screens", async ({
    page,
}, info) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("super_admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/super-admin/dashboard");
    if ((page.viewportSize()?.width ?? 1440) < 1024) {
        await page
            .getByRole("button", { name: "Open workspace navigation" })
            .click();
    }
    await page.getByRole("link", { name: "App & notifications" }).click();
    await expect(
        page.getByRole("heading", { name: "Notify students" }),
    ).toBeVisible();
    await expect(page.getByLabel("Alert type")).toBeVisible();
    await expect(
        page.getByLabel("Schedule for later", { exact: false }),
    ).toBeVisible();
    await expect(page.getByRole("checkbox")).toBeVisible();
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBe(true);
    await page.screenshot({
        path: `test-results/notifications-${info.project.name}.png`,
        fullPage: true,
    });
});

test("native CMS navigation opens the notification page outside its Inertia shell", async ({
    page,
}) => {
    test.skip(
        (page.viewportSize()?.width ?? 0) < 1024,
        "Native sidebar navigation is checked on desktop.",
    );
    await page.addLocatorHandler(
        page.getByRole("dialog", { name: "Licensing Alert" }),
        async (dialog) => {
            await dialog
                .getByRole("button", { name: "Snooze", exact: true })
                .click();
        },
    );
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/cp/);
    const link = page.getByRole("link", {
        name: "App & notifications",
        exact: true,
    });
    await link.click();
    await expect(page).toHaveURL("/notifications");
    await expect(
        page.getByRole("heading", { name: "Notify students" }),
    ).toBeVisible();
});

test("footer installs only after a browser offer and hides after installation", async ({
    page,
}) => {
    await page.goto("/");
    const install = page.locator("footer [data-pwa-install]");
    await expect(install).toBeHidden();
    await expect(page.locator("footer")).toContainText("Add to Home Screen");
    await page.evaluate(() => {
        const state = window as Window & { installCalls: number };
        state.installCalls = 0;
        const offer = new Event("beforeinstallprompt", { cancelable: true });
        Object.assign(offer, {
            prompt: async () => {
                state.installCalls++;
            },
        });
        window.dispatchEvent(offer);
    });
    await expect(install).toBeVisible();
    await install.click();
    expect(
        await page.evaluate(
            () => (window as Window & { installCalls: number }).installCalls,
        ),
    ).toBe(1);
    await expect(install).toBeHidden();
    await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
    await expect(install).toBeHidden();
});
