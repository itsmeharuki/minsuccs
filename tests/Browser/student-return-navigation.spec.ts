import { expect, test } from "@playwright/test";

test("auth pages retain the current public website destination", async ({
    page,
}) => {
    for (const path of ["/login", "/register"]) {
        await page.goto(path);
        const back = page.locator("a.auth-back");
        await expect(back).toHaveAttribute("href", "/");
        await back.click();
        await expect(page).toHaveURL("/");
    }
});
