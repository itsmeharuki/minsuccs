import { test, expect } from "@playwright/test";

test("student finds published CMS content and opens a balanced detail page", async ({
    page,
}, info) => {
    test.setTimeout(120000);
    const login = async (role: string) => {
        await page.context().clearCookies();
        await page.goto("/login");
        await page.getByLabel("Email address").fill(`${role}@example.test`);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).not.toHaveURL(/\/login$/);
    };
    const headers = async () => ({
        "X-XSRF-TOKEN": decodeURIComponent(
            (await page.context().cookies()).find(
                (c) => c.name === "XSRF-TOKEN",
            )!.value,
        ),
        Accept: "application/json",
    });
    await login("admin");
    const slug = `synthetic-search-${info.project.name}`;
    const created = await page.request.post(
        "/cp/collections/announcements/entries/default",
        {
            headers: await headers(),
            data: {
                _blueprint: "announcements",
                slug,
                title: "Needle student search notice",
                summary: "Synthetic search verification.",
                body: "Synthetic notice for search verification only.",
                published: true,
                audience: "students",
                is_archived: false,
            },
        },
    );
    expect(created.ok(), await created.text()).toBeTruthy();
    const id = (await created.json()).data.id;
    try {
        await login("student");
        await page
            .getByRole("searchbox", { name: "Search", exact: true })
            .fill("Needle");
        await page.getByRole("button", { name: "Search", exact: true }).click();
        const result = page.getByRole("link", {
            name: /Needle student search notice/,
        });
        await expect(result).toBeVisible();
        await expect(
            page.getByRole("heading", { name: "Matching announcements" }),
        ).toBeVisible();
        await result.click();
        await expect(page).toHaveURL(`/student/announcements/${slug}`);
        await expect(page.locator("main h1")).toHaveText(
            "Needle student search notice",
        );
        await expect(page.locator("main")).toHaveClass(
            /workspace-content-compact/,
        );
        expect(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
            ),
        ).toBeTruthy();
        await page.screenshot({
            path: `test-results/student-search-detail-${info.project.name}.png`,
            fullPage: true,
            animations: "disabled",
        });
    } finally {
        await login("admin");
        const removed = await page.request.post(
            "/cp/collections/announcements/entries/actions",
            {
                headers: await headers(),
                data: { action: "delete", selections: [id], values: {} },
            },
        );
        expect(removed.ok(), await removed.text()).toBeTruthy();
    }
});

const roles = [
    {
        email: "student",
        pages: [
            "/student/dashboard",
            "/student/announcements",
            "/student/events",
            "/student/fines",
            "/student/profile",
            "/student/settings",
        ],
    },
    {
        email: "super_admin",
        pages: [
            "/super-admin/dashboard",
            "/super-admin/students",
            "/super-admin/approvals",
            "/super-admin/accounts",
            "/super-admin/audit-log",
            "/super-admin/fines",
            "/super-admin/settings",
        ],
    },
    { email: "fines", pages: ["/fines", "/fines/settings"] },
    { email: "homeroom_treasurer", pages: ["/fines", "/fines/settings"] },
    {
        email: "admin",
        pages: [
            "/cp/utilities/college-overview",
            "/cp/utilities/student-directory",
            "/cp/utilities/student-approvals",
            "/cp/utilities/student-fines",
            "/cp/utilities/account-security",
            "/cp/collections/announcements",
        ],
    },
];
for (const role of roles) {
    test(`${role.email} pages fit and offer usable record search`, async ({
        page,
    }, info) => {
        test.setTimeout(150000);
        await page.goto("/login");
        await page
            .getByLabel("Email address")
            .fill(`${role.email}@example.test`);
        await page
            .getByLabel("Password", { exact: true })
            .fill(process.env.BROWSER_TEST_PASSWORD!);
        await page
            .getByRole("button", { name: "Sign in", exact: true })
            .click();
        await expect(page).not.toHaveURL(/\/login$/);
        for (const path of role.pages) {
            await page.goto(path);
            await expect(page.locator("h1").first()).toBeVisible();
            await expect
                .poll(() =>
                    page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                )
                .toBeTruthy();
            await expect(
                page.getByRole("link", { name: "My grades", exact: true }),
            ).toHaveCount(0);
            if (
                !path.endsWith("settings") &&
                !path.endsWith("profile") &&
                !path.endsWith("account-security") &&
                !path.includes("/collections/")
            ) {
                const search = page
                    .locator('input[type="search"][name="q"]')
                    .first();
                await expect(search).toBeVisible();
                await search.fill("zz-no-matches");
                await search.press("Enter");
                await expect(page).toHaveURL(/q=zz-no-matches/);
                await expect(
                    page.locator('input[type="search"][name="q"]').first(),
                ).toHaveValue("zz-no-matches");
            }
            if (info.project.name === "desktop" && !path.startsWith("/cp")) {
                const main = page.locator("main");
                const sidebar = page.locator(".workspace-desktop-sidebar");
                const bounds = await main.boundingBox();
                const side = await sidebar.boundingBox();
                expect(bounds!.x).toBeGreaterThanOrEqual(side!.x + side!.width);
                if (path.endsWith("profile") || path.endsWith("settings")) {
                    const right =
                        page.viewportSize()!.width -
                        (bounds!.x + bounds!.width);
                    const left = bounds!.x - (side!.x + side!.width);
                    expect(Math.abs(right - left)).toBeLessThanOrEqual(2);
                }
            }
            await page.screenshot({
                path: `test-results/scan-${role.email}-${path.split("/").pop()}-${info.project.name}.png`,
                fullPage: true,
                animations: "disabled",
            });
        }
        if (role.email === "student")
            expect((await page.request.get("/student/grades")).status()).toBe(
                404,
            );
    });
}
