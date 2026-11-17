import { test, expect } from "@playwright/test";

test("student sees their fines and violations directly on the dashboard", async ({
    page,
}, info) => {
    const login = async (email: string) => {
        await page.context().clearCookies();
        await page.goto("/login");
        await page.getByLabel("Email address").fill(email);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).not.toHaveURL(/\/login$/);
    };
    await login("fines@example.test");
    const token = decodeURIComponent(
        (await page.context().cookies()).find(
            (cookie) => cookie.name === "XSRF-TOKEN",
        )!.value,
    );
    const violation = `Synthetic assembly violation ${info.project.name}`;
    const paidViolation = `Synthetic settled violation ${info.project.name}`;
    for (const [label, status, amount] of [
        [violation, "unpaid", "75.00"],
        [paidViolation, "paid", "20.00"],
    ]) {
        const response = await page.request.post("/fines", {
            headers: { "X-XSRF-TOKEN": token, Accept: "application/json" },
            maxRedirects: 0,
            data: {
                student_number: "SYNTHETIC-BROWSER-ONLY",
                violation: label,
                amount,
                status,
                issued_on: "2026-10-01",
                notes: "PRIVATE-STAFF-ONLY-DASHBOARD-NOTE",
            },
        });
        expect(response.status(), await response.text()).toBe(302);
    }
    await login("student@example.test");
    await expect(page).toHaveURL("/student/dashboard");
    const panel = page.locator(".student-dashboard-fines");
    await expect(
        panel.getByRole("heading", { name: "My fines & violations" }),
    ).toBeVisible();
    const ownFine = panel.getByRole("listitem").filter({ hasText: violation });
    await expect(ownFine).toBeVisible();
    await expect(ownFine).toContainText("₱75.00");
    await expect(ownFine).toContainText("unpaid");
    await expect(ownFine).toContainText("Issued");
    await expect(
        panel.getByRole("listitem").filter({ hasText: paidViolation }),
    ).toContainText("paid");
    await expect(page.locator("main")).not.toContainText(
        "PRIVATE-STAFF-ONLY-DASHBOARD-NOTE",
    );
    expect(
        await page.evaluate(
            () =>
                Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth,
                ) <= innerWidth,
        ),
    ).toBeTruthy();
    await panel.screenshot({
        path: `test-results/student-dashboard-fines-${info.project.name}.png`,
        animations: "disabled",
    });
    await panel
        .getByRole("link", { name: "View all fines", exact: true })
        .click();
    await expect(page).toHaveURL("/student/fines");
    await expect(page.getByText(violation, { exact: true })).toBeVisible();
});
