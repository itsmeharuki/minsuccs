import { test, expect } from "@playwright/test";

test("super admin creates a homeroom treasurer with a visible section scope", async ({
    page,
}, info) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("super_admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/super-admin/dashboard");
    await page.goto("/super-admin/accounts");
    const password = `Browser9!${process.env.BROWSER_TEST_PASSWORD!}`;
    const form = page.locator('form[action$="/super-admin/accounts"]');
    await form
        .getByLabel("Name", { exact: true })
        .fill("Synthetic homeroom treasurer");
    const email = `home-${info.project.name}@example.test`;
    await form.getByLabel("Email", { exact: true }).fill(email);
    await form
        .getByRole("combobox", { name: "Access", exact: true })
        .selectOption("homeroom_treasurer");
    await form
        .getByRole("combobox", { name: "Year level", exact: true })
        .selectOption("2");
    await form.getByLabel("Section", { exact: true }).fill("SYN-2A");
    await form.getByLabel("Password", { exact: true }).fill(password);
    await form.getByLabel("Confirm password").fill(password);
    await form.getByRole("button", { name: "Create staff account" }).click();
    await expect(page.getByText("Staff account created.", { exact: true })).toBeVisible();
    await expect(page.locator('td[data-label="Access"]').filter({ hasText: 'Homeroom treasurer (Year 2 / SYN-2A)' }).last()).toBeVisible();
    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        )
        .toBeTruthy();
    await page
        .locator('form[action$="/logout"]')
        .first()
        .evaluate((form: HTMLFormElement) => form.requestSubmit());
    await page.waitForURL("/");
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/fines");
    await expect(page.getByText("Year 2 · Section SYN-2A only.")).toBeVisible();
});
