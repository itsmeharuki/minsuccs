import { test, expect, type Page } from "@playwright/test";

async function login(page: Page, role: string) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(`${role}@example.test`);
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(
        role === "admin"
            ? /\/cp\/utilities\/college-overview$/
            : /\/student\/dashboard$/,
    );
}

test("admin manually closes semester and student can view preserved history", async ({
    page,
}, info) => {
    test.setTimeout(120000);
    await page.addLocatorHandler(
        page.getByRole("dialog").filter({ hasText: "Licensing Alert" }),
        async (dialog) => {
            await dialog.getByRole("button", { name: "Snooze" }).click();
        },
    );
    await login(page, "admin");
    await page.goto("/cp/utilities/student-fines");
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    const violation = `Synthetic semester history ${info.project.name}`;
    const cms = page.locator(".ccs-cms");
    // Create only the prerequisite synthetic charge through the authenticated endpoint.
    const created = await page.request.post("/cp/utilities/student-fines", {
        form: {
            _token: await cms
                .locator('.fine-entry-form [name="_token"]')
                .inputValue(),
            student_number: "SYNTHETIC-BROWSER-ONLY",
            violation,
            amount: "25.50",
            issued_on: await cms.locator('[name="issued_on"]').inputValue(),
            status: "unpaid",
        },
    });
    expect(created.ok()).toBeTruthy();
    await page.reload();
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    await expect(
        cms.getByRole("row").filter({ hasText: violation }),
    ).toBeVisible();
    await cms
        .getByRole("link", { name: "Reset semester fines", exact: true })
        .click();
    await expect(
        cms.getByRole("heading", { name: "Reset semester fines" }),
    ).toBeVisible();
    await expect(page.locator("#statamic")).toHaveAttribute("data-v-app", "");
    await expect(cms.locator('[name="unpaid_handling"]')).toHaveValue("");
    await cms.getByLabel("Academic year being closed").fill("2026-2027");
    await cms
        .getByLabel("Semester being closed")
        .fill(`Synthetic ${info.project.name}`);
    await cms
        .getByLabel("How should unpaid fines be handled?")
        .selectOption("archive_all");
    await cms
        .getByLabel("Reason for reset")
        .fill("Synthetic browser test only");
    await cms
        .getByLabel("Your current password")
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await cms.getByLabel("Type RESET to confirm").fill("RESET");
    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        )
        .toBeTruthy();
    await page.screenshot({
        path: `test-results/fine-reset-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
    await cms.getByRole("button", { name: "Confirm semester reset" }).click();
    await expect(cms).toContainText("fine records preserved");
    await expect(
        cms.getByRole("heading", { name: "Previous semester fines" }),
    ).toBeVisible();
    await expect(
        cms.getByRole("row").filter({ hasText: violation }),
    ).toContainText("Unpaid");
    await expect(cms.getByRole("link", { name: /^Edit/ })).toHaveCount(0);
    await page.context().clearCookies();
    await login(page, "student");
    await page.goto("/student/fines");
    await expect(page.getByText(violation, { exact: true })).toHaveCount(0);
    await expect(
        page.getByText("No fines on record", { exact: true }),
    ).toBeVisible();
    await page
        .getByRole("link", { name: "Previous semesters", exact: true })
        .click();
    await expect(page.getByText(violation, { exact: true })).toBeVisible();
    await expect(
        page.getByText("Status at reset", { exact: true }).first(),
    ).toBeVisible();
    await page
        .getByRole("combobox", { name: "Semester", exact: true })
        .selectOption({ label: `2026-2027 · Synthetic ${info.project.name}` });
    await page
        .getByRole("button", { name: "View semester", exact: true })
        .click();
    await expect(page.getByText(violation, { exact: true })).toBeVisible();
    await expect
        .poll(() =>
            page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        )
        .toBeTruthy();
    await page.screenshot({
        path: `test-results/fine-history-${info.project.name}.png`,
        fullPage: true,
        animations: "disabled",
    });
});
