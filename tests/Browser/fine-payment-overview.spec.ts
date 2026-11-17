import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

test("payment simulation shows section totals, paid filters and an automatic homeroom roster", async ({
    page,
}) => {
    test.setTimeout(120000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    execFileSync(
        process.env.PHP_BINARY || "php",
        ["tests/Browser/fine-payment-fixtures.php"],
        { env: process.env },
    );
    async function signIn(email: string) {
        await page.context().clearCookies();
        await page.goto("/login");
        await page.getByLabel("Email address").fill(email);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).toHaveURL(
            email === "admin@example.test"
                ? /\/cp\/utilities\/college-overview$/
                : /\/fines$/,
        );
    }
    async function fits(current: Page) {
        expect(
            await current.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBeTruthy();
    }
    await signIn("fines@example.test");
    const overview = page.locator(".fine-payment-overview");
    await expect(
        overview.getByRole("heading", { name: "Who still needs to pay?" }),
    ).toBeVisible();
    await expect(overview.locator(".payment-stat-unpaid strong")).toHaveText(
        "3",
    );
    await expect(overview.locator(".payment-stat-paid strong")).toHaveText("3");
    await expect(
        overview.locator(".payment-section-table tbody tr"),
    ).toHaveCount(3);
    const roster = overview.locator(".payment-student-panel");
    await expect(roster.locator("tbody tr")).toHaveCount(3);
    await expect(roster).toContainText("SIM-2A-UNPAID");
    await expect(roster).not.toContainText("SIM-2A-PAID");
    await fits(page);
    await overview.screenshot({
        path: test.info().outputPath("society-overview.png"),
    });
    await page
        .getByRole("combobox", { name: "Filter students by payment status" })
        .selectOption("paid");
    await page
        .getByRole("combobox", { name: "Payment list year level" })
        .selectOption("2");
    await page
        .getByRole("combobox", { name: "Payment list section" })
        .selectOption("SYN-2A");
    await page.getByRole("button", { name: "Show students" }).click();
    await expect(roster.locator("tbody tr")).toHaveCount(1);
    await expect(roster).toContainText("SIM-2A-PAID");
    await expect(roster).not.toContainText("SIM-2A-UNPAID");
    await expect(overview.locator(".payment-stat-unpaid strong")).toHaveText(
        "3",
    );
    await fits(page);
    await roster.screenshot({
        path: test.info().outputPath("paid-section.png"),
    });
    const [paidDownload] = await Promise.all([
        page.waitForEvent("download"),
        roster
            .getByRole("link", {
                name: "Export student payments CSV",
                exact: true,
            })
            .click(),
    ]);
    await paidDownload.saveAs(test.info().outputPath("paid-students.csv"));
    const paidCsv = readFileSync((await paidDownload.path())!, "utf8");
    expect(paidCsv).toContain("SIM-2A-PAID");
    expect(paidCsv).not.toContain("SIM-2A-UNPAID");
    expect(paidCsv).not.toContain("SIM-2B");
    await signIn("homeroom_treasurer@example.test");
    await expect(roster.locator("tbody tr")).toHaveCount(5);
    await expect(roster.locator("tbody tr").first()).toContainText(
        "SIM-2A-UNPAID",
    );
    await expect(roster).not.toContainText("SIM-2B");
    await expect(roster).not.toContainText("SIM-3A");
    await expect(
        page.locator(".payment-roster-filters, .fines-toolbar"),
    ).toHaveCount(0);
    await fits(page);
    await overview.screenshot({
        path: test.info().outputPath("homeroom-overview.png"),
    });
    const [homeDownload] = await Promise.all([
        page.waitForEvent("download"),
        roster
            .getByRole("link", {
                name: "Export student payments CSV",
                exact: true,
            })
            .click(),
    ]);
    const homeCsv = readFileSync((await homeDownload.path())!, "utf8");
    expect(homeCsv).toContain("SIM-2A-PAID");
    expect(homeCsv).toContain("SIM-2A-UNPAID");
    expect(homeCsv).not.toContain("SIM-2B");
    expect(homeCsv).not.toContain("SIM-3A");
    await signIn("admin@example.test");
    await page.goto("/cp/utilities/student-fines");
    const licensing = page.getByRole("dialog", { name: "Licensing Alert" });
    await licensing
        .waitFor({ state: "visible", timeout: 1500 })
        .catch(() => {});
    if (await licensing.isVisible()) {
        await licensing
            .getByRole("button", { name: "Snooze", exact: true })
            .click();
    }
    await expect(overview.locator(".payment-stat-unpaid strong")).toHaveText(
        "3",
    );
    await expect(
        overview.locator(".payment-section-table tbody tr"),
    ).toHaveCount(3);
    await fits(page);
    await overview.screenshot({
        path: test.info().outputPath("cms-overview.png"),
    });
    const sectionChart = overview.locator(".payment-section-panel");
    await sectionChart.scrollIntoViewIfNeeded();
    await expect(
        sectionChart.getByRole("heading", {
            name: "Payment progress per section",
        }),
    ).toBeVisible();
    await sectionChart.locator("tbody tr").last().scrollIntoViewIfNeeded();
    await expect(sectionChart.locator("tbody tr").last()).toBeVisible();
    await sectionChart.screenshot({
        path: test.info().outputPath("cms-section-chart.png"),
    });
    const [fineDownload] = await Promise.all([
        page.waitForEvent("download"),
        page
            .getByRole("link", { name: "Export fine records CSV", exact: true })
            .click(),
    ]);
    await fineDownload.saveAs(test.info().outputPath("fine-records.csv"));
    const fineCsv = readFileSync((await fineDownload.path())!, "utf8");
    expect(fineCsv).toContain('"Fine ID"');
    expect(fineCsv).toContain("SIM-2B-UNPAID");
    await signIn("fines@example.test");
    await page.goto("/fines?status=unpaid&q=SIM-2B-UNPAID");
    await page
        .locator(".fines-records tbody tr")
        .filter({ hasText: "SIM-2B-UNPAID" })
        .getByRole("link", { name: /Edit fine/ })
        .click();
    const edit = page.getByRole("dialog", { name: "Edit fine", exact: true });
    await edit.getByLabel("Status", { exact: true }).selectOption("paid");
    await edit.getByRole("button", { name: "Save fine", exact: true }).click();
    await expect(overview.locator(".payment-stat-unpaid strong")).toHaveText(
        "2",
    );
    await expect(overview.locator(".payment-stat-paid strong")).toHaveText("4");
    await expect(roster).not.toContainText("SIM-2B-UNPAID");
    await page.goto("/fines?payment_status=paid&year_level=2&section=SYN-2B");
    await expect(roster.locator("tbody tr")).toHaveCount(2);
    await expect(roster).toContainText("SIM-2B-UNPAID");
    await fits(page);
    await overview.screenshot({
        path: test.info().outputPath("after-payment.png"),
    });
});
