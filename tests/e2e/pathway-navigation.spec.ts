import { test, expect } from "@playwright/test";

test("user can navigate from goal to pathway resource", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: /what do you want to achieve/i })).toBeVisible();

  await page.getByRole("link", { name: /explore cardano/i }).first().click();

  await expect(page.getByRole("heading", { name: "Explore Cardano", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What is Cardano?", level: 2 })).toBeVisible();

  const resourceLink = page.getByRole("link", { name: /open resource/i }).first();
  await expect(resourceLink).toBeVisible();
  await expect(resourceLink).toHaveAttribute("href", /^https:\/\//);
});

test("direct discovery recommends explore pathway", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("searchbox", { name: /search or type what you want/i }).fill("I want to understand Cardano");
  await page.getByRole("searchbox", { name: /search or type what you want/i }).press("Enter");

  await expect(page.getByRole("region", { name: /your suggested path/i })).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();

  await expect(page.getByRole("heading", { name: "Explore Cardano", level: 1 })).toBeVisible();
});

test("guided discovery recommends explore pathway", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.getByLabel(/new to cardano/i).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByLabel(/understand cardano/i).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await expect(page.getByRole("link", { name: /start pathway/i })).toBeVisible();
});

test("staking intent shows use direction resources without fake pathway", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("searchbox", { name: /search or type what you want/i }).fill("stake ada");
  await page.getByRole("searchbox", { name: /search or type what you want/i }).press("Enter");

  await expect(page.getByRole("region", { name: /recommended places to continue/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /start pathway/i })).toHaveCount(0);
});

test("contribute nav scrolls to contribution instructions", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/what-is-cardano");

  await page.getByRole("navigation", { name: /main navigation/i }).getByRole("link", { name: /contribute/i }).click();

  await expect(page).toHaveURL(/\/#contribute$/);
  await expect(page.getByRole("heading", { name: /contribute to cardano pathways/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /contribution guide/i })).toHaveAttribute(
    "href",
    /CONTRIBUTING\.md/,
  );
});

test("foundation exit build shows verified ecosystem route", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await expect(page.getByRole("heading", { name: /where do you want to go next/i })).toBeVisible();
  await page.getByRole("button", { name: "Build", exact: true }).click();

  await expect(page.getByRole("heading", { name: /recommended places to continue/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /open resource/i }).first()).toHaveAttribute(
    "href",
    "https://cardano.org/developers/",
  );
  await expect(page.getByRole("link", { name: /start pathway/i })).toHaveCount(0);
});

test("foundation exit govern shows governance ecosystem guidance", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await page.getByRole("button", { name: "Govern", exact: true }).click();

  await expect(page.getByRole("heading", { name: /recommended places to continue/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /open resource/i }).first()).toHaveAttribute(
    "href",
    /^https:\/\/developers\.cardano\.org\//,
  );
});

test("foundation exit connect shows community destinations", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await page.getByRole("button", { name: "Connect", exact: true }).click();

  await expect(page.getByRole("heading", { name: /recommended places to continue/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /open resource/i }).first()).toHaveAttribute(
    "href",
    "https://cardano.org/docs/communities/",
  );
});

test("guided contribute content shows role-specific ecosystem route", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.getByRole("radio", { name: /i already use cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /contribute to the ecosystem/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /^content$/i }).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await expect(page.getByRole("region", { name: /recommended places to continue/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /start pathway/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /open resource/i }).first()).toHaveAttribute(
    "href",
    "https://cardano.org/what-is-cardano/",
  );
});

test("guided build web2 shows differentiated developer route", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.getByRole("radio", { name: /i build or contribute to cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /build on cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /web2 developer/i }).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await expect(page.getByRole("region", { name: /recommended places to continue/i })).toBeVisible();
  const resourceLinks = page.getByRole("link", { name: /open resource/i });
  await expect(resourceLinks.nth(1)).toHaveAttribute("href", /^https:\/\/developers\.cardano\.org\/docs\/get-started/);
});
