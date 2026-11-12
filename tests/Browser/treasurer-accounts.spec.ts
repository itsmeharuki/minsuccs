import { test, expect } from "@playwright/test";

test("homeroom fine form selects an assigned student and retains the selection when editing", async ({
    page,
}, info) => {
    await page.goto("/login");
    await page
        .getByLabel("Email address")
        .fill("homeroom_treasurer@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/fines");
    await page
        .getByRole("link", { name: "Record a fine", exact: true })
        .click();
    const form = page.getByRole("dialog", {
        name: "Record a fine",
        exact: true,
    });
    const student = form.getByRole("combobox", {
        name: "Student number",
        exact: true,
    });
    await expect(student).toBeFocused();
    await expect(student.locator("option")).toHaveCount(2);
    await expect(student.locator("option").last()).toHaveText(
        "SYNTHETIC-BROWSER-ONLY — Synthetic Student",
    );
    await expect(
        form.getByText("Only students in Year 2, Section SYN-2A are listed."),
    ).toBeVisible();
    await student.selectOption("SYNTHETIC-BROWSER-ONLY");
    await expect(form.locator("[data-student-name]")).toHaveText(
        "Synthetic Student",
    );
    const violation = `Dropdown check ${info.project.name}`;
    await form.getByLabel("Violation", { exact: true }).fill(violation);
    await form.getByLabel("Amount (₱)").fill("25");
    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        )
        .toBeTruthy();
    await page.screenshot({
        path: `test-results/homeroom-dropdown-${info.project.name}.png`,
        animations: "disabled",
    });
    await form
        .getByRole("button", { name: "Record fine", exact: true })
        .click();
    await expect(
        page.getByRole("row").filter({ hasText: violation }),
    ).toBeVisible();
    await page
        .getByRole("row")
        .filter({ hasText: violation })
        .getByRole("link", { name: /Edit fine/ })
        .click();
    const edit = page.getByRole("dialog", { name: "Edit fine", exact: true });
    await expect(
        edit.getByRole("combobox", { name: "Student number", exact: true }),
    ).toHaveValue("SYNTHETIC-BROWSER-ONLY");
    await edit
        .getByLabel("Violation", { exact: true })
        .fill(`${violation} revised`);
    await edit.getByRole("button", { name: "Save fine", exact: true }).click();
    await expect(
        page.getByRole("row").filter({ hasText: `${violation} revised` }),
    ).toBeVisible();
});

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
    await expect(
        page
            .locator('td[data-label="Access"]')
            .filter({ hasText: "Homeroom treasurer (Year 2 / SYN-2A)" })
            .last(),
    ).toBeVisible();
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
