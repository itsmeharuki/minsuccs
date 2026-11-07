import { expect, test } from "@playwright/test";

test("school email validation gives immediate feedback before sign up", async ({
    page,
}) => {
    await page.goto("/register");
    const email = page.getByLabel("Email address", { exact: true });
    const submit = page.getByRole("button", { name: "Sign up", exact: true });
    const hint = page.locator("#email-domain-hint");
    let registrationRequests = 0;
    page.on("request", (request) => {
        if (
            request.method() === "POST" &&
            new URL(request.url()).pathname === "/register"
        ) {
            registrationRequests++;
        }
    });

    await expect(submit).toBeDisabled();
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    for (const address of [
        "student@gmail.com",
        "student@yahoo.com",
        "student@minsu.edu.ph.evil.test",
        "student@students.minsu.edu.ph",
    ]) {
        await email.fill(address);
        await expect(email).toHaveAttribute("aria-invalid", "true");
        await expect(hint).toHaveAttribute("role", "alert");
        await expect(hint).toHaveClass(/text-destructive/);
        await expect(submit).toBeDisabled();
    }
    await email.fill("Student@MinSU.EDU.PH");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    await expect(hint).not.toHaveAttribute("role", "alert");
    await expect(submit).toBeEnabled();
    await email.clear();
    await expect(submit).toBeDisabled();
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    expect(registrationRequests).toBe(0);
});
