import { test, expect } from "@playwright/test";

for (const item of [
    {
        role: "super_admin",
        start: "/super-admin/dashboard",
        label: "Student directory",
        next: "/super-admin/students",
    },
    {
        role: "fines",
        start: "/fines",
        label: "Account settings",
        next: "/fines/settings",
    },
    {
        role: "homeroom_treasurer",
        start: "/fines",
        label: "Account settings",
        next: "/fines/settings",
    },
    {
        role: "student",
        start: "/student/dashboard",
        label: "Account settings",
        next: "/student/settings",
    },
]) {
    test(`${item.role} workspace navigation supports small screens and keyboard use`, async ({
        page,
    }, info) => {
        await page.goto("/login");
        await page
            .getByLabel("Email address")
            .fill(`${item.role}@example.test`);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).toHaveURL(item.start);
        await expect(page.locator("main h1")).toBeVisible();
        if (item.start === "/fines") {
            await page
                .getByRole("link", { name: "Record a fine", exact: true })
                .click();
            const form = page.getByRole("dialog", {
                name: "Record a fine",
                exact: true,
            });
            await expect(form).toBeVisible();
            await expect(
                form.getByLabel("Student number", { exact: true }),
            ).toBeFocused();
            await expect(
                form.getByRole("button", { name: "Record fine", exact: true }),
            ).toBeVisible();
            await expect
                .poll(() =>
                    page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                )
                .toBeTruthy();
            await page.screenshot({
                path: `test-results/workspace-fine-form-${item.role}-${info.project.name}.png`,
                animations: "disabled",
            });
            await page.keyboard.press("Escape");
            await expect(form).not.toBeVisible();
        }
        if (item.role === "student") {
            const logout = page
                .locator(".workspace-topbar")
                .getByRole("button", {
                    name: "Open student account menu",
                    exact: true,
                });
            await expect(logout).toBeVisible();
            const bounds = await logout.boundingBox();
            expect(bounds!.height).toBeGreaterThanOrEqual(44);
            expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(
                page.viewportSize()!.width,
            );
        }
        await expect
            .poll(() =>
                page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            )
            .toBeTruthy();
        await expect(page.locator("body")).not.toHaveAttribute(
            "data-page-loading",
            "",
        );
        await page.screenshot({
            path: `test-results/workspace-${item.role}-${info.project.name}.png`,
            fullPage: true,
            animations: "disabled",
        });
        const trigger = page.locator(
            '[aria-label="Open workspace navigation"], [aria-label="Open portal navigation"]',
        );
        if ((page.viewportSize()?.width ?? 1440) < 1024) {
            await trigger.click();
            const drawer = page.getByRole("dialog");
            await expect(drawer).toBeVisible();
            await expect(trigger).toHaveAttribute("aria-expanded", "true");
            for (let i = 0; i < 15; i++) {
                await page.keyboard.press("Tab");
                await expect
                    .poll(() =>
                        drawer.evaluate((node) =>
                            node.contains(document.activeElement),
                        ),
                    )
                    .toBeTruthy();
            }
            await page.screenshot({
                path: `test-results/workspace-menu-${item.role}-${info.project.name}.png`,
                animations: "disabled",
            });
            await page.keyboard.press("Escape");
            await expect(drawer).not.toBeVisible();
            await expect(trigger).toBeFocused();
            await trigger.click();
            await page.mouse.click(page.viewportSize()!.width - 4, 300);
            await expect(drawer).not.toBeVisible();
            await trigger.click();
            await drawer
                .getByRole("link", { name: item.label, exact: true })
                .click();
        } else {
            await expect(trigger).not.toBeVisible();
            await page
                .locator(".workspace-desktop-sidebar")
                .getByRole("link", { name: item.label, exact: true })
                .click();
        }
        await expect(page).toHaveURL(item.next);
        await expect(page.locator("main h1")).toBeVisible();
        if (item.role === "super_admin") {
            await expect(
                page.getByText("Synthetic Computing Program"),
            ).toBeVisible();
        }
        await expect
            .poll(() =>
                page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            )
            .toBeTruthy();
        await page.screenshot({
            path: `test-results/workspace-details-${item.role}-${info.project.name}.png`,
            fullPage: true,
            animations: "disabled",
        });
        if (item.role === "student") {
            const account = page.getByRole("button", {
                name: "Open student account menu",
            });
            await account.focus();
            await page.keyboard.press("Enter");
            await page
                .getByRole("menuitem", { name: "My profile", exact: true })
                .click();
            await expect(page).toHaveURL("/student/profile");
            await expect(
                page
                    .locator(".student-information-grid dt")
                    .filter({ hasText: /^Program$/ }),
            ).toHaveCount(0);
            await account.click();
            await page
                .getByRole("menuitem", { name: "Log out", exact: true })
                .click();
            await page
                .getByRole("alertdialog")
                .getByRole("button", { name: "Log out", exact: true })
                .click();
            await expect(page).toHaveURL("/");
            await page.goto("/student/dashboard");
            await expect(page).toHaveURL("/login");
        }
    });
}
