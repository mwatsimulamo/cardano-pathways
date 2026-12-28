import { expect, test } from "@playwright/test";

test("Stake ADA opens as a text, and its optional quiz remembers progress", async ({
  page,
}) => {
  await page.goto("/pathways");
  await page.getByRole("link", { name: /Stake ADA, Explore pathway/i }).click();
  await expect(page).toHaveURL(/\/pathways\/stake-ada\/delegation-fundamentals$/);

  await page.getByRole("button", { name: /skip the quiz/i }).click();
  await expect(
    page.getByRole("heading", { name: /before you continue/i }),
  ).toBeInViewport();
  await page.getByRole("link", { name: /into a locked vault/i }).click();
  await expect(page).toHaveURL(/\/pathways\/stake-ada\/explore$/);
  await page.getByRole("button", { name: "Delegate", exact: true }).click();
  await page.getByRole("button", { name: /spend 30 ada/i }).click();
  await page.getByRole("button", { name: /next stop/i }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /when does my first reward/i }),
  ).toBeFocused();

  await page.reload();
  await expect(
    page.getByRole("heading", { level: 1, name: /when does my first reward/i }),
  ).toBeVisible();
  await expect(page.getByText(/lending weight, not my ada/i)).toBeVisible();

  await page.getByRole("link", { name: /read the full text/i }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Stake ADA" }),
  ).toBeVisible();
});
