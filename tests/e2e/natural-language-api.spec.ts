import { test, expect, type Page, type Route } from "@playwright/test";

async function mockInterpretApi(
  page: Page,
  handler: (route: Route) => Promise<void>,
): Promise<void> {
  await page.route(/\/api\/interpret$/, async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    await handler(route);
  });
}

test("E2E A: HTTP build interpretation recommends Start Building", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    sessionStorage.setItem(
      "cardano-pathways:user-context",
      JSON.stringify({ completedFoundation: true }),
    ),
  );
  await page.reload();

  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .fill("I work with React and TypeScript and want to start developing on Cardano.");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .press("Enter");

  await expect(page.getByText(/web development experience/i).first()).toBeVisible({
    timeout: 10000,
  });
  await page.getByRole("link", { name: /start this pathway/i }).click();
  await expect(
    page.getByRole("heading", { name: /start building on cardano/i, level: 1 }),
  ).toBeVisible();
});

test("E2E B: HTTP FR governance interpretation", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    sessionStorage.setItem(
      "cardano-pathways:user-context",
      JSON.stringify({ completedFoundation: true }),
    ),
  );
  await page.reload();

  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .fill("Je veux participer à la gouvernance Cardano");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .press("Enter");

  await expect(
    page.getByText(/participate in cardano governance/i).first(),
  ).toBeVisible({
    timeout: 10000,
  });
  await page.getByRole("link", { name: /start this pathway/i }).click();
  await expect(
    page.getByRole("heading", { name: /governance/i, level: 1 }),
  ).toBeVisible();
});

test("E2E C: API failure shows fallback and guided finder remains usable", async ({
  page,
}) => {
  await mockInterpretApi(page, async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      json: { error: "provider_unavailable" },
    });
  });

  await page.goto("/");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .fill("novel cardano goal phrase without alias or fixture match");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .press("Enter");

  await expect(
    page.getByText(/couldn't interpret that request right now/i),
  ).toBeVisible({
    timeout: 10000,
  });
  await page
    .getByRole("region", { name: /couldn't interpret that request right now/i })
    .getByRole("button", { name: "Help me find my pathway", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("E2E D: invalid taxonomy response triggers fallback", async ({ page }) => {
  await mockInterpretApi(page, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      json: {
        interpretation: {
          confidence: "high",
          intentId: "made-up-intent",
        },
      },
    });
  });

  await page.goto("/");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .fill("novel cardano goal phrase without alias or fixture match");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .press("Enter");

  await expect(
    page.getByText(/couldn't interpret that request right now/i),
  ).toBeVisible({
    timeout: 10000,
  });
  await expect(page.getByRole("link", { name: /start this pathway/i })).toHaveCount(0);
});

test("E2E E: HTTP SPO interpretation does not invent a pathway", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    sessionStorage.setItem(
      "cardano-pathways:user-context",
      JSON.stringify({ completedFoundation: true }),
    ),
  );
  await page.reload();

  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .fill("I want to become an SPO");
  await page
    .getByRole("searchbox", { name: /describe your goal in cardano/i })
    .press("Enter");

  await expect(page.getByText(/running cardano infrastructure/i).first()).toBeVisible({
    timeout: 10000,
  });
  await expect(
    page.getByRole("region", { name: /no direct pathway yet/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /start this pathway/i })).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /stake pool operation/i }).first(),
  ).toBeVisible();
});
