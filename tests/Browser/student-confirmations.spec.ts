import { test, expect } from "@playwright/test";

test("student settings and logout require confirmation", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/\/student\/dashboard/);
    await page.goto("/student/settings");
    let passwordRequests = 0;
    let logoutRequests = 0;
    page.on("request", (request) => {
        if (
            request.method() === "PUT" &&
            request.url().endsWith("/account/password")
        )
            passwordRequests++;
        if (request.method() === "POST" && request.url().endsWith("/logout"))
            logoutRequests++;
    });
    await page
        .getByLabel("Current password", { exact: true })
        .fill("IncorrectPassword123!");
    await page
        .getByLabel("New password", { exact: true })
        .fill("SyntheticPassword456!");
    await page
        .getByLabel("Confirm new password", { exact: true })
        .fill("SyntheticPassword456!");
    await page
        .getByRole("button", { name: "Update password", exact: true })
        .click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toContainText("Update your password?");
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    expect(passwordRequests).toBe(0);
    await expect(page.getByLabel("New password", { exact: true })).toHaveValue(
        "SyntheticPassword456!",
    );
    await page
        .getByRole("button", { name: "Update password", exact: true })
        .click();
    await dialog
        .getByRole("button", { name: "Confirm update", exact: true })
        .click();
    await expect(
        page.getByLabel("Current password", { exact: true }),
    ).toHaveAttribute("aria-invalid", "true");
    expect(passwordRequests).toBe(1);
    await page
        .getByRole("button", { name: "Open student account menu" })
        .click();
    await page.getByRole("menuitem", { name: "Log out" }).click();
    await expect(dialog).toContainText("Log out of your account?");
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    expect(logoutRequests).toBe(0);
    await expect(page).toHaveURL(/\/student\/settings/);
    await page
        .getByRole("button", { name: "Open student account menu" })
        .click();
    await page.getByRole("menuitem", { name: "Log out" }).click();
    await dialog.getByRole("button", { name: "Log out", exact: true }).click();
    await expect(page).not.toHaveURL(/\/student\//);
    expect(logoutRequests).toBe(1);
});
