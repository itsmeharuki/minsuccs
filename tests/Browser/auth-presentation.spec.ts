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
    const ccs = await page.locator(".auth-ccs-logo").boundingBox();
    const school = await page.locator(".auth-school-seal").boundingBox();
    expect(school!.x - (ccs!.x + ccs!.width)).toBeGreaterThanOrEqual(12);
    expect(
        Math.abs(ccs!.y + ccs!.height / 2 - school!.y - school!.height / 2),
    ).toBeLessThan(1);
    if (info.project.name !== "desktop") {
        const back = await page.locator(".auth-back").boundingBox();
        expect(back!.x + back!.width).toBeLessThan(ccs!.x - 12);
        const university = await page.locator(".auth-university").boundingBox();
        const college = await page.locator(".auth-college h2").boundingBox();
        expect(university!.x).toBe(college!.x);
        expect(university!.y).toBeGreaterThan(back!.y + back!.height);
    }
    await expect(page.locator(".auth-form-card")).toHaveCSS("zoom", "0.86");
    await expect(page.locator(".auth-form-card")).toHaveCSS(
        "box-shadow",
        "none",
    );
    await expect(page.locator('button[type="submit"]')).toHaveCSS(
        "box-shadow",
        "none",
    );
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
    await expect(page.getByLabel("Email address")).toHaveCSS(
        "border-color",
        "rgb(183, 128, 22)",
    );
    await expect
        .poll(() =>
            page
                .getByLabel("Email address")
                .evaluate((el) => getComputedStyle(el).boxShadow),
        )
        .toContain("4px");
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
        page.getByText(
            "Email verification and college approval are required before signing in.",
        ),
    ).toHaveCount(0);
    if (info.project.name === "mobile") {
        const form = await page.locator(".auth-form-card").boundingBox();
        expect(form!.height).toBeLessThan(1300);
    }
    await expect(
        page.getByRole("group", { name: "01 Student information" }),
    ).toBeVisible();
    await expect(
        page.getByRole("group", { name: "02 Account security" }),
    ).toBeVisible();
    await expect(page.locator(".auth-form-card")).toHaveCSS(
        "box-shadow",
        "none",
    );
    const fields = page.locator(
        '[data-registration-form] input:not([name="website"]), [data-registration-form] select',
    );
    for (const field of await fields.all()) {
        const box = await field.boundingBox();
        expect(box!.height).toBeGreaterThanOrEqual(
            info.project.name === "desktop" ? 40 : 47,
        );
        expect(box!.width).toBeGreaterThanOrEqual(
            info.project.name === "desktop" ? 100 : 95,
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

test("homepage hero keeps the desktop portrait and hides it on phones", async ({
    page,
}, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("https://connect.facebook.net/**", (route) =>
        route.abort(),
    );
    await page.route("https://www.facebook.com/**", (route) => route.abort());
    await page.goto("/");
    const hero = page.locator(".home-hero");
    const heading = hero.locator("h1");
    await expect(heading).toBeVisible();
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
        await hero.evaluate(
            (el) => getComputedStyle(el, "::after").backgroundImage,
        ),
    ).toContain("linear-gradient");
    if (info.project.name === "desktop") {
        expect(photo!.x).toBeGreaterThanOrEqual(text!.x + text!.width);
        expect(photo!.width).toBeGreaterThan(500);
    } else {
        await expect(hero.locator(".home-hero-portrait")).toBeHidden();
        expect(photo).toBeNull();
        expect((await hero.boundingBox())!.height).toBeLessThan(
            text!.height + 24,
        );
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
