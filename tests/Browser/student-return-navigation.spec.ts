import { expect, test } from "@playwright/test";

test("auth pages offer an explicit return to the public website", async ({
    page,
}) => {
    await page.goto("/login");
    await expect(
        page.getByLabel("Email address", { exact: true }),
    ).toHaveAttribute("placeholder", "you@minsu.edu.ph");
    if (page.viewportSize()!.width < 1024) {
        await page
            .getByRole("link", { name: "Back to college website", exact: true })
            .click();
        await expect(page).toHaveURL("/");
    }
    await page.goto("/register");
    await page
        .getByRole("link", { name: "Back to college website", exact: true })
        .click();
    await expect(page).toHaveURL("/");
});
