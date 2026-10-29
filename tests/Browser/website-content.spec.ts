import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("CMS uploads faculty and dean photos and publishes editable website settings", async ({
    page,
}, info) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on("pageerror", (error) => {
        errors.push(error.message);
        console.log(`CMS browser error: ${error.stack}`);
    });
    page.on("response", (response) => {
        if (response.status() >= 500)
            errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/college-overview/);

    await page.goto("/cp/collections/faculty/entries/create/default");
    await expect(page.getByRole("textbox", { name: /^Title/ })).toBeVisible({
        timeout: 30000,
    });
    await page
        .getByRole("textbox", { name: /^Title/ })
        .fill(`Synthetic faculty portrait ${info.project.name}`);
    await page
        .getByRole("textbox", { name: "Position", exact: true })
        .fill("Synthetic faculty role");
    await page
        .getByRole("textbox", { name: /^Short summary/ })
        .fill("Synthetic profile summary.");
    await page
        .getByRole("textbox", { name: /^Body/ })
        .fill("Synthetic faculty biography.");
    await page
        .getByRole("textbox", { name: "Image description", exact: true })
        .fill("Synthetic faculty portrait");
    const upload = page.waitForResponse(
        (response) =>
            response.request().method() === "POST" &&
            new URL(response.url()).pathname === "/cp/assets",
    );
    await page
        .locator('input[type="file"]')
        .last()
        .setInputFiles({
            name: `faculty-${info.project.name}.png`,
            mimeType: "image/png",
            buffer: readFileSync("storage/framework/testing/browser-image.png"),
        });
    const uploaded = await upload;
    expect(uploaded.ok(), await uploaded.text()).toBeTruthy();
    await page.waitForLoadState("networkidle");
    if (info.project.name !== "desktop")
        await page.getByRole("tab", { name: "Sidebar", exact: true }).click();
    const slug = `qa-faculty-${info.project.name}`;
    const slugInput = page.getByRole("textbox", { name: /^Slug/ });
    await expect(slugInput).toHaveValue(
        `synthetic-faculty-portrait-${info.project.name}`,
    );
    await slugInput.fill(slug);
    await slugInput.press("Tab");
    await page.getByRole("switch", { name: "Published", exact: true }).check();
    const saved = page.waitForResponse(
        (response) =>
            response.request().method() === "POST" &&
            response.url().endsWith("/faculty/entries/default"),
    );
    await page
        .getByRole("button", { name: "Save & Publish", exact: true })
        .click();
    expect((await saved).ok()).toBeTruthy();
    await expect(page).toHaveURL(
        /\/cp\/collections\/faculty(?:\?site=default)?$/,
    );
    await page.goto(`/faculty/${slug}`);
    await expect(
        page.getByText("Synthetic faculty role", { exact: true }),
    ).toBeVisible();
    const portrait = page.getByRole("img", {
        name: "Synthetic faculty portrait",
        exact: true,
    });
    await expect(portrait).toBeVisible();
    await expect
        .poll(() =>
            portrait.evaluate(
                (image: HTMLImageElement) =>
                    image.complete && image.naturalWidth > 0,
            ),
        )
        .toBeTruthy();
    await page.goto("/faculty");
    await expect(
        page
            .getByRole("img", {
                name: "Synthetic faculty portrait",
                exact: true,
            })
            .first(),
    ).toBeVisible();

    await page.goto("/cp/globals/site");
    await expect(
        page.getByRole("heading", { name: "Website settings", exact: true }),
    ).toBeVisible();
    const initialPage = await page
        .locator("[data-page]")
        .getAttribute("data-page");
    const originalValues = JSON.parse(initialPage!).props.values;
    try {
        await page.goto("/cp/globals/site");
        await expect(
            page.getByRole("heading", {
                name: "Website settings",
                exact: true,
            }),
        ).toBeVisible();
        await page
            .getByRole("tab", { name: "Dean message", exact: true })
            .click();
        await page
            .getByRole("switch", { name: "Show dean message", exact: true })
            .check();
        await page
            .getByRole("textbox", { name: "Dean name", exact: true })
            .fill("Synthetic dean");
        await page
            .getByRole("textbox", { name: "Dean message", exact: true })
            .fill("Synthetic approved dean message from CMS.");
        const deanPanel = page.getByRole("tabpanel", {
            name: "Dean message",
            exact: true,
        });
        await deanPanel.getByRole("img").first().hover();
        await deanPanel
            .getByRole("button", { name: /Remove/ })
            .first()
            .click();
        const deanUpload = page.waitForResponse(
            (response) =>
                response.request().method() === "POST" &&
                new URL(response.url()).pathname === "/cp/assets",
        );
        // Removing the selection does not delete the original file.
        await page
            .locator('input[type="file"]')
            .last()
            .setInputFiles({
                name: `dean-${info.project.name}.png`,
                mimeType: "image/png",
                buffer: readFileSync(
                    "storage/framework/testing/browser-image.png",
                ),
            });
        expect((await deanUpload).ok()).toBeTruthy();
        await page.waitForLoadState("networkidle");
        await page.getByRole("tab", { name: "Homepage", exact: true }).click();
        await page
            .getByRole("textbox", { name: /^Homepage title/ })
            .fill("Synthetic CMS homepage");
        if (info.project.name === "desktop") {
            await page
                .getByRole("tab", {
                    name: "Navigation and footer",
                    exact: true,
                })
                .click();
        } else {
            await page
                .getByRole("tablist")
                .locator("..")
                .getByRole("button", {
                    name: "Open dropdown menu",
                    exact: true,
                })
                .click();
            await page
                .getByRole("menuitem", {
                    name: "Navigation and footer",
                    exact: true,
                })
                .click();
        }
        await page
            .getByRole("textbox", { name: "Footer introduction", exact: true })
            .fill("Synthetic editable footer.");
        const settingsSaved = page.waitForResponse(
            (response) =>
                response.request().method() === "PATCH" &&
                response.url().includes("/globals/site/variables"),
        );
        await page
            .getByRole("button", { name: /^(Save|Save Changes)$/ })
            .first()
            .click();
        const settingsResponse = await settingsSaved;
        expect(
            settingsResponse.ok(),
            await settingsResponse.text(),
        ).toBeTruthy();
        await page.goto("/");
        await expect(
            page.getByRole("heading", {
                name: "Synthetic CMS homepage",
                exact: true,
            }),
        ).toBeVisible();
        await expect(
            page.getByText("Synthetic approved dean message from CMS.", {
                exact: true,
            }),
        ).toBeVisible();
        await expect(
            page.getByText("Synthetic editable footer.", { exact: true }),
        ).toBeVisible();
        expect(await page.locator("body").innerText()).not.toContain(
            "Lorem ipsum",
        );
        const dean = page.getByRole("img", {
            name: "Synthetic dean",
            exact: true,
        });
        await expect(dean).toBeVisible();
        await expect
            .poll(() =>
                dean.evaluate(
                    (image: HTMLImageElement) =>
                        image.complete && image.naturalWidth > 0,
                ),
            )
            .toBeTruthy();
        expect(errors).toEqual([]);
    } finally {
        const csrf = (await page.context().cookies()).find(
            (cookie) => cookie.name === "XSRF-TOKEN",
        );
        const restored = await page.request.patch(
            "/cp/globals/site/variables",
            {
                data: originalValues,
                headers: {
                    Accept: "application/json",
                    "X-XSRF-TOKEN": decodeURIComponent(csrf!.value),
                },
            },
        );
        expect(restored.ok(), await restored.text()).toBeTruthy();
    }
});

test("CMS gallery uploads ordered photos and displays the album on the website", async ({
    page,
}, info) => {
    test.setTimeout(120000);
    await page.goto("/login");
    await page.getByLabel("Email address").fill("admin@example.test");
    await page
        .getByLabel("Password", { exact: true })
        .fill(process.env.BROWSER_TEST_PASSWORD!);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(/college-overview/);
    await page.goto("/cp/collections/gallery/entries/create/default");
    const title = `Synthetic album ${info.project.name}`;
    await page.getByRole("textbox", { name: /^Title/ }).fill(title);
    await page
        .getByRole("textbox", { name: /^Short summary/ })
        .fill("Synthetic album summary.");
    await page
        .getByRole("textbox", { name: /^Body/ })
        .fill("Synthetic album description.");
    const names = [
        `album-one-${info.project.name}.png`,
        `album-two-${info.project.name}.png`,
    ];
    const uploads = names.map((name) =>
        page.waitForResponse(async (response) => {
            if (
                response.request().method() !== "POST" ||
                new URL(response.url()).pathname !== "/cp/assets"
            )
                return false;
            const payload = await response.json();
            return (payload.data ?? payload).basename === name;
        }),
    );
    await page
        .locator('input[type="file"]')
        .last()
        .setInputFiles(
            names.map((name) => ({
                name,
                mimeType: "image/png",
                buffer: readFileSync(
                    "storage/framework/testing/browser-image.png",
                ),
            })),
        );
    for (const response of await Promise.all(uploads))
        expect(response.ok(), await response.text()).toBeTruthy();
    await page.waitForLoadState("networkidle");
    if (info.project.name !== "desktop")
        await page.getByRole("tab", { name: "Sidebar", exact: true }).click();
    const slugInput = page.getByRole("textbox", { name: /^Slug/ });
    await expect(slugInput).toHaveValue(`synthetic-album-${info.project.name}`);
    await page.getByRole("switch", { name: "Published", exact: true }).check();
    const saved = page.waitForResponse(
        (response) =>
            response.request().method() === "POST" &&
            response.url().endsWith("/gallery/entries/default"),
    );
    await page
        .getByRole("button", { name: "Save & Publish", exact: true })
        .click();
    expect((await saved).ok()).toBeTruthy();
    await expect(page).toHaveURL(
        /\/cp\/collections\/gallery(?:\?site=default)?$/,
    );
    await page.goto(`/gallery/synthetic-album-${info.project.name}`);
    await expect(
        page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    const photos = page.getByRole("img", { name: title, exact: true });
    await expect(photos).toHaveCount(2);
    await photos.last().scrollIntoViewIfNeeded();
    await expect
        .poll(() =>
            photos.evaluateAll((images: HTMLImageElement[]) =>
                images.every(
                    (image) => image.complete && image.naturalWidth > 0,
                ),
            ),
        )
        .toBeTruthy();
});
