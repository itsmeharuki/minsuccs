import { test, expect } from "@playwright/test";

test("account forms remain readable and usable on narrow screens", async ({
    page,
}, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/login");
    await expect(
        page.getByRole("heading", { name: "Sign in", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".auth-form-card")).toHaveCSS("zoom", "0.86");
    await expect(page.locator(".auth-college h2")).toHaveCSS(
        "color",
        "rgb(36, 65, 50)",
    );
    if (info.project.name === "desktop") {
        const identity = await page.locator(".auth-identity").boundingBox();
        expect(identity!.width / page.viewportSize()!.width).toBeCloseTo(
            0.536,
            2,
        );
    }
    expect(await page.locator("input:focus").count()).toBe(0);
    await expect(page.locator(".auth-campus")).toBeVisible();
    await expect
        .poll(() =>
            page
                .locator(".auth-campus")
                .evaluate(
                    (img: HTMLImageElement) =>
                        img.complete && img.naturalWidth > 0,
                ),
        )
        .toBeTruthy();
    await page.getByLabel("Email address").fill("student@example.test");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
    await page
        .getByLabel("Password", { exact: true })
        .fill("ExampleOnly123456");
    await page
        .getByRole("button", { name: "Show password", exact: true })
        .click();
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
        "type",
        "text",
    );
    await page
        .getByRole("button", { name: "Hide password", exact: true })
        .click();
    await page.getByLabel("Email address").clear();
    await page.getByLabel("Password", { exact: true }).clear();
    await page.screenshot({
        path: `docs/screenshots/login-${info.project.name}.png`,
        fullPage: true,
    });
    await page.getByRole("link", { name: "Sign up", exact: true }).click();
    await expect(
        page.getByRole("heading", { name: "Sign up", exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole("group", { name: "01 Student information" }),
    ).toBeVisible();
    await expect(
        page.getByRole("group", { name: "02 Account security" }),
    ).toBeVisible();
    const fields = page.locator(
        '[data-registration-form] input:not([name="website"]), [data-registration-form] select',
    );
    for (const field of await fields.all()) {
        const box = await field.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(
            info.project.name === "desktop" ? 40 : 47,
        );
        expect(box!.width).toBeGreaterThanOrEqual(
            info.project.name === "desktop" ? 100 : 200,
        );
        expect(
            await field.evaluate((el) =>
                parseFloat(getComputedStyle(el).fontSize),
            ),
        ).toBeGreaterThanOrEqual(16);
    }
    for (const [id, label] of [
        ["password", "Show password"],
        ["password_confirmation", "Show password confirmation"],
    ]) {
        await page.locator(`#${id}`).fill("ExampleOnly123456");
        await page.getByRole("button", { name: label, exact: true }).click();
        await expect(page.locator(`#${id}`)).toHaveAttribute("type", "text");
        await page
            .getByRole("button", {
                name: label.replace("Show", "Hide"),
                exact: true,
            })
            .click();
        await page.locator(`#${id}`).clear();
    }
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    await page.screenshot({
        path: `docs/screenshots/registration-${info.project.name}.png`,
        fullPage: true,
    });
    await page.getByRole("link", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/login");
    expect(errors).toEqual([]);
});

test("homepage hero keeps its composition with larger readable text and photo", async ({
    page,
}, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = page.locator(".home-hero");
    const heading = hero.locator("h1");
    expect(
        await heading.evaluate((el) =>
            parseFloat(getComputedStyle(el).fontSize),
        ),
    ).toBeGreaterThanOrEqual(38);
    const text = await hero.locator(".hero-rise").boundingBox();
    const photo = await hero.locator(".home-hero-portrait").boundingBox();
    await expect(hero.locator(".home-hero-portrait")).toHaveCSS(
        "mask-image",
        "none",
    );
    expect(
        await hero
            .locator(".home-hero-portrait")
            .evaluate((el) => getComputedStyle(el, "::after").backgroundImage),
    ).toContain("linear-gradient");
    if (info.project.name === "desktop") {
        expect(photo!.x).toBeGreaterThanOrEqual(text!.x + text!.width);
        expect(photo!.width).toBeGreaterThan(500);
    } else {
        expect(photo!.y).toBeGreaterThanOrEqual(text!.y + text!.height - 1);
        expect(photo!.width).toBeGreaterThan(page.viewportSize()!.width * 0.85);
    }
    expect(
        await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
        ),
    ).toBeTruthy();
    await expect(
        hero.getByRole("link", { name: "View programs", exact: true }),
    ).toHaveAttribute("href", "/programs");
    await expect(
        hero.getByRole("link", { name: "About CCS", exact: true }),
    ).toHaveAttribute("href", "/about");
    await hero.screenshot({
        path: test.info().outputPath(`hero-${info.project.name}.png`),
    });
});
