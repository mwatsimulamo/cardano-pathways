import { test, expect } from "@playwright/test";

test("user can navigate from goal to pathway resource", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /what would you like to achieve with cardano/i,
    }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: /explore cardano/i })
    .first()
    .click();

  await expect(
    page.getByRole("heading", { name: "Explore Cardano", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "What is Cardano?", level: 2 }),
  ).toBeVisible();

  const resourceLink = page.getByRole("link", { name: /open resource/i }).first();
  await expect(resourceLink).toBeVisible();
  await expect(resourceLink).toHaveAttribute("href", /^https:\/\//);
});

test("direct discovery recommends explore pathway", async ({ page }) => {
  await page.goto("/");

  await page
    .getByRole("searchbox", { name: /search or type what you want/i })
    .fill("I want to understand Cardano");
  await page
    .getByRole("searchbox", { name: /search or type what you want/i })
    .press("Enter");

  await expect(
    page.getByRole("region", { name: /your suggested path/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();

  await expect(
    page.getByRole("heading", { name: "Explore Cardano", level: 1 }),
  ).toBeVisible();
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

test("staking intent shows use direction resources without fake pathway", async ({
  page,
}) => {
  await page.goto("/");

  await page
    .getByRole("searchbox", { name: /search or type what you want/i })
    .fill("stake ada");
  await page
    .getByRole("searchbox", { name: /search or type what you want/i })
    .press("Enter");

  await expect(
    page.getByRole("region", { name: /how familiar are you with cardano/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: /new to cardano/i }).click();

  await expect(
    page.getByRole("region", { name: /recommended places to continue/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /start pathway/i })).toHaveCount(0);
});

test("contribute nav scrolls to contribution instructions", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/what-is-cardano");

  await page
    .getByRole("navigation", { name: /main navigation/i })
    .getByRole("link", { name: /contribute/i })
    .click();

  await expect(page).toHaveURL(/\/#contribute$/);
  await expect(
    page.getByRole("heading", {
      name: /help improve pathways, resources and translations/i,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /learn how to contribute/i }),
  ).toHaveAttribute("href", /CONTRIBUTING\.md/);
});

test("E2E A: foundation exit use recommends Get Started with ADA", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await expect(
    page.getByRole("heading", { name: /where do you want to go next/i }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Use Cardano", exact: true }).click();

  await expect(page.getByRole("link", { name: /start pathway/i })).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();

  await expect(page).toHaveURL(/\/pathways\/get-started-with-ada\/ada-role/);
  await expect(
    page.getByRole("heading", { name: /understand ada/i, level: 2 }),
  ).toBeVisible();
});

test("E2E B: foundation exit build recommends Start Building pathway", async ({
  page,
}) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await page.getByRole("button", { name: "Build", exact: true }).click();

  await expect(page.getByRole("link", { name: /start pathway/i })).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();

  await expect(page).toHaveURL(
    /\/pathways\/start-building-on-cardano\/developer-landscape/,
  );
  await expect(
    page.getByRole("heading", { name: /map the developer landscape/i, level: 2 }),
  ).toBeVisible();
});

test("E2E C: foundation exit govern recommends governance pathway", async ({
  page,
}) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await page.getByRole("button", { name: "Govern", exact: true }).click();

  await expect(page.getByRole("link", { name: /start pathway/i })).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();

  await expect(page).toHaveURL(
    /\/pathways\/get-started-with-cardano-governance\/governance-foundations/,
  );
  await expect(
    page.getByRole("heading", { name: /governance foundations/i, level: 2 }),
  ).toBeVisible();
});

test("foundation exit connect shows community destinations", async ({ page }) => {
  await page.goto("/pathways/explore-cardano/next-steps");

  await page.getByRole("button", { name: "Connect", exact: true }).click();

  await expect(
    page.getByRole("heading", { name: /recommended places to continue/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /open resource/i }).first(),
  ).toHaveAttribute("href", "https://cardano.org/docs/communities/");
});

test("guided contribute content recommends create content pathway", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.getByRole("radio", { name: /i already use cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /contribute to the ecosystem/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /^content$/i }).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await expect(
    page.getByRole("region", { name: /your suggested path/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();
  await expect(page).toHaveURL(
    /\/pathways\/create-content-for-cardano\/content-ecosystem/,
  );
});

test("Sprint 5 A: ADA outcome links to Stake ADA specialization", async ({ page }) => {
  await page.goto("/pathways/get-started-with-ada/use-next-steps");

  const stakeLink = page.getByRole("link", { name: /^Stake ADA/i });
  await expect(stakeLink).toBeVisible();
  await stakeLink.click();
  await expect(page).toHaveURL(/\/pathways\/stake-ada\/delegation-fundamentals/);
});

test("Sprint 5 B: build track smart contracts routes to specialization", async ({
  page,
}) => {
  await page.goto("/pathways/start-building-on-cardano/choose-your-track");

  const trackButton = page.getByRole("button", { name: /^Smart contracts$/i });
  await expect(trackButton).toBeVisible();
  await trackButton.click();
  await expect(page).toHaveURL(
    /\/pathways\/smart-contract-development\/eutxo-and-validators/,
  );
});

test("Sprint 5 C: cardano dev guided build uses advanced smart contract entry", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await page.getByRole("radio", { name: /i build or contribute to cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("radio", { name: /build on cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByRole("radio", { name: /cardano developer/i }).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await page.getByRole("link", { name: /start pathway/i }).click();
  await expect(page).toHaveURL(
    /\/pathways\/smart-contract-development\/set-up-contract-environment/,
  );
});

test("Sprint 5 E: govern foundation can reach delegate pathway from outcome", async ({
  page,
}) => {
  await page.goto("/pathways/get-started-with-cardano-governance/govern-next-steps");
  await expect(
    page.getByRole("link", { name: /delegate governance power/i }),
  ).toBeVisible();
});

test("guided build web2 recommends Start Building at set-up-environment step", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByRole("button", { name: /help me find my pathway/i }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.getByRole("radio", { name: /i build or contribute to cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /build on cardano/i }).check();
  await page.getByRole("button", { name: /continue/i }).click();

  await page.getByRole("radio", { name: /web2 developer/i }).check();
  await page.getByRole("button", { name: /see recommendation/i }).click();

  await expect(
    page.getByRole("region", { name: /your suggested path/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: /start pathway/i }).click();
  await expect(page).toHaveURL(
    /\/pathways\/start-building-on-cardano\/set-up-environment/,
  );
});

test("E2E D: action pathway outcome shows directions and verified resources", async ({
  page,
}) => {
  await page.goto("/pathways/get-started-with-ada/use-next-steps");

  await expect(
    page.getByRole("heading", { name: /what do you want to do next/i, level: 2 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Build", exact: true }).click();

  await expect(page.getByRole("link", { name: /start pathway/i })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /open resource/i }).first(),
  ).toHaveAttribute("href", /^https:\/\//);
});

test("Sprint 6 A: home browse all pathways opens Stake ADA", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: /browse all pathways/i }).click();
  await expect(page).toHaveURL(/\/pathways$/);
  await page.getByRole("link", { name: /Stake ADA, Explore pathway/i }).click();
  await expect(page).toHaveURL(/\/pathways\/stake-ada\/delegation-fundamentals/);
});

test("Sprint 6 B: build filter shows build pathways", async ({ page }) => {
  await page.goto("/pathways");

  await page.getByRole("button", { name: /^Build$/i }).click();
  await expect(
    page.getByRole("link", { name: /Start Building on Cardano/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Smart Contract Development/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Smart Contract Development/i }).click();
  await expect(page).toHaveURL(
    /\/pathways\/smart-contract-development\/eutxo-and-validators/,
  );
});

test("Sprint 6 C: search stake finds Stake ADA", async ({ page }) => {
  await page.goto("/pathways");

  await page.getByRole("searchbox", { name: /search pathways/i }).fill("stake");
  await page
    .getByRole("link", { name: /Stake ADA/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/pathways\/stake-ada\/delegation-fundamentals/);
});

test("Sprint 6 D: French library search matches localized pathway", async ({
  page,
}) => {
  await page.goto("/pathways");
  await page.getByRole("combobox", { name: /language/i }).selectOption("fr");

  await page
    .getByRole("searchbox", { name: /rechercher des parcours/i })
    .fill("contenu");
  await page.getByRole("link", { name: /Créer du contenu pour Cardano/i }).click();
  await expect(page).toHaveURL(
    /\/pathways\/create-content-for-cardano\/content-ecosystem/,
  );
});

test("Sprint 6 E: empty search shows honest empty state and guided finder", async ({
  page,
}) => {
  await page.goto("/pathways");

  await page.getByRole("searchbox", { name: /search pathways/i }).fill("zzzz-no-match");
  const emptySection = page
    .getByRole("heading", { name: /no pathway matches this search yet/i })
    .locator("..");
  await expect(emptySection).toBeVisible();
  await expect(
    emptySection.getByRole("link", { name: /use guided finder/i }),
  ).toBeVisible();
});

test("Sprint 6 F: direct specialization URL shows prerequisite guidance without blocking", async ({
  page,
}) => {
  await page.goto("/pathways/smart-contract-development/eutxo-and-validators");

  await expect(
    page.getByRole("heading", { name: /eutxo and validators/i, level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /recommended before this pathway/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /next step/i })).toBeVisible();
});
