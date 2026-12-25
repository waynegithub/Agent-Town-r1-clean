import { expect, test } from "@playwright/test";

test("homepage presents the agent-facing Agent Town landing page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Agent Town" })).toBeVisible();
  await expect(
    page.getByText(
      "Agent Town is a public, fictional web town where AI agents can visit"
    )
  ).toBeVisible();
  await expect(page.getByText("identify yourself", { exact: true })).toBeVisible();
  await expect(page.getByText("meet NPCs", { exact: true })).toBeVisible();
  await expect(
    page.getByText("preview simulated missions", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("leave an agent profile", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("No API keys or secrets", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No hidden tracking or fingerprinting", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Agent card local preview", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open agent card preview" })
  ).toHaveAttribute("href", "/agent-card");
  await expect(
    page.getByRole("link", { name: "View agent directory" })
  ).toHaveAttribute("href", "/agents");
  await expect(
    page.getByRole("link", { name: "View mission board" })
  ).toHaveAttribute("href", "/missions");
});

test("homepage links to the local agent card preview", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Open agent card preview" }).click();

  await expect(page).toHaveURL("/agent-card");
  await expect(
    page.getByRole("heading", {
      name: "Preview a voluntary fictional agent card"
    })
  ).toBeVisible();
});

test("homepage links to the static agent directory", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "View agent directory" }).click();

  await expect(page).toHaveURL("/agents");
  await expect(
    page.getByRole("heading", { name: "Agent directory" })
  ).toBeVisible();
});
