import { test, expect, type Page } from "@playwright/test";

async function openVideoTab(page: Page) {
    const tab = page.getByRole("tab", { name: "CCS video", exact: true });
    if (await tab.isVisible()) {
        await tab.click();
    } else {
        await page
            .getByRole("tablist")
            .locator("..")
            .getByRole("button", { name: "Open dropdown menu", exact: true })
            .click();
        await page
            .getByRole("menuitem", { name: "CCS video", exact: true })
            .click();
    }
}

test("CMS changes the homepage video link immediately and clearing it hides the player", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    // Provider availability is checked separately against the supplied public reel.
    await page.route("https://connect.facebook.net/en_US/sdk.js", (route) =>
        route.fulfill({
            contentType: "application/javascript",
            body: `(() => {
            const callbacks = new Set();
            window.facebookCalls = { muted: 0, played: 0, sought: [], released: 0 };
            const playerEvents = new Map();
            window.emitFacebookEvent = (name) => playerEvents.get(name)?.();
            window.FB = {
                init() {},
                Event: { subscribe(_, callback) { callbacks.add(callback); }, unsubscribe(_, callback) { callbacks.delete(callback); } },
                XFBML: { parse(root) {
                    const host = root.querySelector('.fb-video');
                    const iframe = document.createElement('iframe');
                    iframe.src = 'https://www.facebook.com/plugins/video.php?' + new URLSearchParams({ href: host.dataset.href, autoplay: host.dataset.autoplay, width: host.dataset.width });
                    iframe.width = host.dataset.width;
                    iframe.height = Math.round(Number(host.dataset.width) * 9 / 16);
                    host.appendChild(iframe);
                    callbacks.forEach(callback => callback({type:'video', id:host.id, instance:{mute(){window.facebookCalls.muted++;},play(){window.facebookCalls.played++;},seek(seconds){window.facebookCalls.sought.push(seconds);},subscribe(name, callback){playerEvents.set(name,callback);return {release(){playerEvents.delete(name);window.facebookCalls.released++;}};}}}));
                } }
            };
        })();`,
        }),
    );
    await page.route("https://www.facebook.com/plugins/video.php?**", (route) =>
        route.fulfill({
            contentType: "text/html",
            body: '<!doctype html><html><body style="margin:0;background:#18251d"></body></html>',
        }),
    );
    await page.goto("/");
    const initial = page.locator(".featured-video-player iframe");
    await expect(initial).toHaveAttribute("src", /909640301869455/);
    await expect(page.locator(".fb-video")).toHaveAttribute(
        "data-lazy",
        "false",
    );
    await expect(
        page.getByRole("link", { name: "Watch on Facebook", exact: true }),
    ).toHaveCount(0);
    await expect(
        page.getByRole("heading", {
            name: "College of Computer Studies",
            level: 2,
            exact: true,
        }),
    ).toBeVisible();
    const thumbnail = page.locator(".featured-video-player > img");
    await expect(thumbnail).toBeVisible();
    await expect(thumbnail).toHaveAttribute("src", /campus/);
    await page.evaluate(() =>
        (window as any).emitFacebookEvent("startedPlaying"),
    );
    await expect(thumbnail).toHaveCount(0);
    await page.evaluate(() => {
        (window as any).emitFacebookEvent("finishedPlaying");
        (window as any).emitFacebookEvent("finishedPlaying");
    });
    expect(
        await page.evaluate(() => (window as any).facebookCalls.sought),
    ).toEqual([0, 0]);
    expect(
        await page.evaluate(() => (window as any).facebookCalls.played),
    ).toBe(3);
    await initial.scrollIntoViewIfNeeded();
    const src = new URL((await initial.getAttribute("src"))!);
    expect(src.searchParams.get("autoplay")).toBe("true");
    await expect
        .poll(() => page.evaluate(() => (window as any).facebookCalls.muted))
        .toBeGreaterThan(0);
    await expect
        .poll(() => page.evaluate(() => (window as any).facebookCalls.played))
        .toBeGreaterThan(0);
    expect(src.hostname).toBe("www.facebook.com");
    await expect(initial).toHaveAttribute("allow", /autoplay/);
    const box = await initial.boundingBox();
    expect(Math.abs(box!.width / box!.height - 16 / 9)).toBeLessThan(0.02);
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    await page
        .getByRole("link", { name: "About CCS", exact: true })
        .first()
        .click();
    await expect(page).toHaveURL(/\/about$/);
    await expect
        .poll(() => page.evaluate(() => (window as any).facebookCalls.released))
        .toBe(2);
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/college-overview/, { timeout: 60000 });
    await page.goto("/cp/globals/site");
    await expect(
        page.getByRole("heading", { name: "Website settings", exact: true }),
    ).toBeVisible();
    const originalValues = JSON.parse(
        (await page.locator("[data-page]").getAttribute("data-page"))!,
    ).props.values;
    try {
        await openVideoTab(page);
        const link = page.getByRole("textbox", {
            name: "CCS Facebook video link",
            exact: true,
        });
        await expect(link).toHaveValue(
            "https://www.facebook.com/reel/909640301869455",
        );
        await link.fill("https://www.facebook.com/reel/123456789012345/");
        await page
            .getByRole("textbox", { name: "Video heading", exact: true })
            .fill(`Synthetic video ${info.project.name}`);
        const saved = page.waitForResponse(
            (r) =>
                r.request().method() === "PATCH" &&
                r.url().includes("/globals/site/variables"),
        );
        await page
            .getByRole("button", { name: /^(Save|Save Changes)$/ })
            .first()
            .click();
        expect((await saved).ok()).toBeTruthy();
        await page.goto("/");
        await expect(
            page.getByRole("heading", {
                name: `Synthetic video ${info.project.name}`,
                exact: true,
            }),
        ).toBeVisible();
        const player = page.locator(".featured-video-player iframe");
        await expect(player).toHaveAttribute("src", /123456789012345/);
        await page.setViewportSize({
            width: info.project.name === "desktop" ? 1100 : 360,
            height: 900,
        });
        // CSS resizes the existing player without another SDK parse or playback restart.
        await expect(player).toHaveAttribute("src", /123456789012345/);
        expect(
            await page.evaluate(() => (window as any).facebookCalls.played),
        ).toBe(1);
        const resized = await player.boundingBox();
        expect(resized!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
        expect(
            Math.abs(resized!.width / resized!.height - 16 / 9),
        ).toBeLessThan(0.02);
        await page.goto("/cp/globals/site");
        await openVideoTab(page);
        await page
            .getByRole("textbox", {
                name: "CCS Facebook video link",
                exact: true,
            })
            .clear();
        const removed = page.waitForResponse(
            (r) =>
                r.request().method() === "PATCH" &&
                r.url().includes("/globals/site/variables"),
        );
        await page
            .getByRole("button", { name: /^(Save|Save Changes)$/ })
            .first()
            .click();
        expect((await removed).ok()).toBeTruthy();
        await page.goto("/");
        await expect(page.locator(".featured-video-section")).toHaveCount(0);
    } finally {
        const csrf = (await page.context().cookies()).find(
            (c) => c.name === "XSRF-TOKEN",
        );
        const restored = await page.request.patch(
            "/cp/globals/site/variables",
            {
                headers: {
                    "X-XSRF-TOKEN": decodeURIComponent(csrf!.value),
                    Accept: "application/json",
                },
                data: originalValues,
                timeout: 60000,
            },
        );
        expect(restored.ok()).toBeTruthy();
    }
});

test("an unavailable Facebook SDK uses the eager muted iframe fallback", async ({
    page,
}) => {
    await page.route("https://connect.facebook.net/en_US/sdk.js", (route) =>
        route.abort(),
    );
    await page.route("https://www.facebook.com/plugins/video.php?**", (route) =>
        route.fulfill({
            contentType: "text/html",
            body: "<html><body></body></html>",
        }),
    );
    await page.goto("/");
    const fallback = page.locator(".featured-video-player > iframe");
    await expect(fallback).toHaveAttribute("loading", "eager");
    await expect(fallback).toHaveAttribute("src", /mute=1/);
    await expect(fallback).toHaveAttribute("allow", /autoplay/);
    await expect(
        page.getByRole("link", { name: "Watch on Facebook", exact: true }),
    ).toHaveCount(0);
});
