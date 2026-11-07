import { test, expect } from "@playwright/test";
import { resolve } from "node:path";

test("student photo persists in navigation and student pages stay neutral", async ({
    page,
}, info) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    await page.goto("/student/profile");
    await page
        .locator("input[type=file]")
        .setInputFiles(resolve("storage/framework/testing/browser-image.png"));
    await page.getByRole("button", { name: "Save photo", exact: true }).click();
    await expect(
        page.getByRole("button", { name: "Change photo", exact: true }),
    ).toBeVisible();
    await page.reload();
    const expectedYearLabel = await page
        .locator("#profile-year_level option:checked")
        .textContent();
    const account = page.getByRole("button", {
        name: "Open student account menu",
    });
    const navPhoto = account.locator("img");
    await expect(navPhoto).toBeVisible();
    const photoUrl = await navPhoto.getAttribute("src");
    expect(photoUrl).toContain("/storage/avatars/");
    await expect
        .poll(() =>
            navPhoto.evaluate(
                (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
            ),
        )
        .toBeTruthy();
    await account.click();
    await expect(
        page.getByRole("menuitem", { name: "My profile", exact: true }),
    ).toBeVisible();
    await expect(
        page.getByRole("menuitem", { name: "Log out", exact: true }),
    ).toBeVisible();
    const accountMenu = page.getByRole("menu");
    const menuBox = await accountMenu.boundingBox();
    expect(menuBox!.x).toBeGreaterThanOrEqual(0);
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(
        page.viewportSize()!.width,
    );
    await page.screenshot({
        path: `test-results/student-account-menu-${info.project.name}.png`,
        animations: "disabled",
    });
    await page.keyboard.press("Escape");
    await expect(account).toBeFocused();
    await account.click();
    await page.locator("main h1").click({ force: true });
    await expect(accountMenu).not.toBeVisible();
    const mobile = page.viewportSize()!.width < 1024;
    if (mobile)
        await page
            .getByRole("button", { name: "Open portal navigation" })
            .click();
    const sidebar = mobile
        ? page.getByRole("dialog")
        : page.locator(".workspace-desktop-sidebar");
    await expect(
        sidebar.getByRole("link", { name: "My profile", exact: true }),
    ).toHaveCount(0);
    await expect(
        sidebar.getByRole("link", { name: "College website" }),
    ).toHaveCount(1);
    await expect(sidebar.getByRole("button", { name: "Log out" })).toHaveCount(
        0,
    );
    if (mobile) {
        const close = sidebar.getByRole("button", {
            name: "Close",
            exact: true,
        });
        const closeBox = await close.boundingBox();
        const brandBox = await sidebar
            .locator(".workspace-brand")
            .boundingBox();
        expect(closeBox!.height).toBeGreaterThanOrEqual(44);
        expect(closeBox!.y + closeBox!.height + 12).toBeLessThanOrEqual(
            brandBox!.y,
        );
        await close.click();
        await expect(sidebar).not.toBeVisible();
    }
    for (const section of [
        "dashboard",
        "grades",
        "fines",
        "announcements",
        "events",
        "profile",
        "settings",
    ]) {
        await page.goto(`/student/${section}`);
        await expect(page.locator("main h1")).toBeVisible();
        await expect(
            page.getByRole("button", {
                name: "Open student account menu",
                exact: true,
            }),
        ).toHaveCount(1);
        await expect(
            page.getByRole("link", { name: "Notifications", exact: true }),
        ).toBeVisible();
        await expect(page.locator('main a[href="/"]')).toHaveCount(0);
        await expect(
            page.locator('main a[href="/student/profile#edit-profile"]'),
        ).toHaveCount(section === "dashboard" ? 1 : 0);
        await expect(page.getByText(/Auto-optimized|Optimized to/)).toHaveCount(
            0,
        );
        await expect
            .poll(() =>
                page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            )
            .toBeTruthy();
        if (section === "dashboard") {
            const banner = await page
                .locator(".student-overview-banner")
                .boundingBox();
            const avatar = await page
                .locator(".student-overview-banner > .relative")
                .boundingBox();
            expect(avatar!.y + avatar!.height).toBeGreaterThan(
                banner!.y + banner!.height,
            );
            await expect(
                page.locator(".student-overview-details"),
            ).toContainText("Synthetic Computing Program");
            await expect(
                page.locator(".student-overview-details"),
            ).toContainText(expectedYearLabel!);
            await expect(
                page.locator(".student-overview-details"),
            ).toContainText("SYNTHETIC-BROWSER-ONLY");
            expect(banner!.height).toBeLessThanOrEqual(230);
            await expect(page.locator(".student-overview-banner")).toHaveCount(
                1,
            );
            await expect(
                page.locator(".student-overview-banner img"),
            ).toHaveAttribute("src", photoUrl!);
            await expect(page.locator(".workspace-welcome")).toHaveCount(0);
            for (const card of await page
                .locator(".workspace-quick-card")
                .all()) {
                await expect(card).toHaveCSS(
                    "background-image",
                    /linear-gradient/,
                );
            }
            if (page.viewportSize()!.width <= 700) {
                const cards = page.locator(".workspace-quick-card");
                const first = await cards.nth(0).boundingBox();
                const second = await cards.nth(1).boundingBox();
                const grid = await page
                    .locator(".workspace-quick-grid")
                    .boundingBox();
                expect(Math.abs(first!.y - second!.y)).toBeLessThan(2);
                expect(second!.x).toBeGreaterThan(first!.x + first!.width);
                expect(grid!.height).toBeLessThan(260);
            }
            if (page.viewportSize()!.width > 700) {
                for (const card of await page
                    .locator(".workspace-quick-card")
                    .all()) {
                    expect((await card.boundingBox())!.height).toBeLessThan(
                        150,
                    );
                }
            }
            for (const panel of await page
                .locator(".student-updates-panel")
                .all()) {
                expect((await panel.boundingBox())!.height).toBeLessThan(200);
            }
            await expect(page.locator(".student-welcome-aside")).toHaveCount(0);
            await page.screenshot({
                path: `test-results/student-neutral-${info.project.name}.png`,
                fullPage: true,
                animations: "disabled",
            });
        }
        if (section === "profile") {
            await expect(page.locator(".student-overview-banner")).toHaveCount(
                0,
            );
            await expect(page.locator(".student-profile-identity")).toHaveCSS(
                "background-image",
                "none",
            );
            await expect(page.locator(".student-information-row")).toHaveCount(
                4,
            );
            await page.screenshot({
                path: `test-results/student-profile-neutral-${info.project.name}.png`,
                fullPage: true,
                animations: "disabled",
            });
        }
    }
});

test("overview update profile opens the editor and saves student names", async ({
    page,
}, info) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
    const update = page.getByRole("link", {
        name: "Update profile",
        exact: true,
    });
    await expect(update).toBeVisible();
    const banner = await page.locator(".student-overview-banner").boundingBox();
    const button = await update.boundingBox();
    expect(button!.y).toBeGreaterThanOrEqual(banner!.y + banner!.height);
    expect(button!.height).toBeGreaterThanOrEqual(44);
    expect(
        Math.abs(button!.x + button!.width - banner!.x - banner!.width),
    ).toBeLessThan(2);
    await update.click();
    await expect(page).toHaveURL(/\/student\/profile#edit-profile$/);
    const updatedFirstName = `Updated ${info.project.name}`;
    await expect(
        page.getByRole("button", { name: "Save changes", exact: true }),
    ).toBeDisabled();
    await page.getByLabel("First name", { exact: true }).fill(updatedFirstName);
    await page.getByLabel("Middle name (optional)", { exact: true }).fill("");
    await page.getByLabel("Last name", { exact: true }).fill("Student");
    await page.getByLabel("Year level", { exact: true }).selectOption("3");
    const updatedSection = `SYN-${info.project.name}`;
    await page.getByLabel("Section", { exact: true }).fill(updatedSection);
    let profileWrites = 0;
    page.on("request", (request) => {
        if (
            request.method() === "PUT" &&
            request.url().endsWith("/student/profile")
        )
            profileWrites++;
    });
    await page
        .getByRole("button", { name: "Save changes", exact: true })
        .click();
    const confirmation = page.getByRole("alertdialog");
    await expect(confirmation).toContainText("Save your profile changes?");
    await confirmation
        .getByRole("button", { name: "Cancel", exact: true })
        .click();
    expect(profileWrites).toBe(0);
    await expect(page.getByLabel("First name", { exact: true })).toHaveValue(
        updatedFirstName,
    );
    await page
        .getByRole("button", { name: "Save changes", exact: true })
        .click();
    await confirmation
        .getByRole("button", { name: "Confirm save", exact: true })
        .click();
    await expect(
        page.getByText("Profile updated.", { exact: true }),
    ).toBeVisible();
    expect(profileWrites).toBe(1);
    await page.reload();
    await expect(page.getByLabel("First name", { exact: true })).toHaveValue(
        updatedFirstName,
    );
    await expect(page.getByLabel("Last name", { exact: true })).toHaveValue(
        "Student",
    );
    await expect(page.getByLabel("Year level", { exact: true })).toHaveValue(
        "3",
    );
    await expect(page.getByLabel("Section", { exact: true })).toHaveValue(
        updatedSection,
    );
    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        )
        .toBeTruthy();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
        path: `test-results/student-profile-editor-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    await page.goto("/student/dashboard");
    await expect(page.locator(".student-overview-details")).toContainText(
        "Third Year",
    );
    await expect(page.locator(".student-overview-banner h1")).toHaveText(
        `${updatedFirstName} Student`,
    );
});
