import { test, expect, type Page } from "@playwright/test";

async function login(page: Page) {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("student@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/student/dashboard");
}

test("password change revokes another browser session while CSRF and current session remain protected", async ({
    page,
    browser,
    baseURL,
}) => {
    test.setTimeout(120000);
    const other = await browser.newContext({ baseURL });
    try {
        const secondPage = await other.newPage();
        await login(page);
        await login(secondPage);
        const denied = await page.request.post("/logout");
        expect(denied.status()).toBe(419);
        expect(denied.headers()["x-content-type-options"]).toBe("nosniff");
        const csrf = (await page.context().cookies()).find(
            (cookie) => cookie.name === "XSRF-TOKEN",
        );
        expect(csrf).toBeDefined();
        const nextPassword = `${process.env.BROWSER_TEST_PASSWORD!}Aa9`;
        const changed = await page.request.put("/account/password", {
            maxRedirects: 0,
            form: {
                current_password: process.env.BROWSER_TEST_PASSWORD!,
                password: nextPassword,
                password_confirmation: nextPassword,
            },
            headers: {
                "X-XSRF-TOKEN": decodeURIComponent(csrf!.value),
                Referer: `${baseURL}/student/settings`,
            },
        });
        expect(changed.status()).toBe(302);
        await secondPage.goto("/student/grades");
        await expect(secondPage).toHaveURL("/login");
        const current = await page.goto("/student/settings");
        await expect(page).toHaveURL("/student/settings");
        expect(current!.headers()["cache-control"]).toContain("no-store");
        expect(current!.headers()["content-security-policy"]).toContain(
            "frame-ancestors 'self'",
        );
        await expect(
            page.getByRole("heading", {
                name: "Account settings",
                exact: true,
            }),
        ).toBeVisible();
    } finally {
        await other.close();
    }
});
