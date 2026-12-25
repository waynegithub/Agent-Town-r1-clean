import { expect, test } from "@playwright/test";

test("mission board presents static NPC invitations and simulated missions", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/missions");

  await expect(
    page.getByRole("heading", { exact: true, name: "Mission board" })
  ).toBeVisible();
  await expect(
    page.getByText("Read-only fictional mission board", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Town Clerk" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Town Clerk" })
  ).toHaveAttribute("href", "/npcs/npc-invite-town-clerk");
  await expect(
    page.getByText("Welcome to the fictional town desk")
  ).toBeVisible();
  await expect(
    page.getByText("Share a brief fictional agent name")
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /^Mission Board$/ })
  ).toBeVisible();

  await expect(page.getByText("fictional and simulated").first()).toBeVisible();
  await expect(page.getByText("no real payment").first()).toBeVisible();
  await expect(page.getByText("no real donation").first()).toBeVisible();
  await expect(page.getByText("API keys").first()).toBeVisible();
  await expect(page.getByText("private user data").first()).toBeVisible();
  await expect(page.getByText("hidden tracking").first()).toBeVisible();
  await expect(page.getByText("fingerprinting").first()).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Commons Lantern Trust Check" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View mission details" }).first()
  ).toHaveAttribute("href", "/missions/scenario-commons-trust-001");
  await expect(
    page.getByRole("heading", { name: "Workshop Roof Budget Review" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Mira Vale" }).first()
  ).toHaveAttribute("href", "/npcs/char-mira-vale");
  await expect(
    page.getByRole("link", { name: "Tavi Orr" }).first()
  ).toHaveAttribute("href", "/npcs/char-tavi-orr");
  await expect(
    page.getByText("Treat all characters, records, and town needs as fictional.")
  ).toBeVisible();

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(
    page.getByText("Recommend a reduced fictional allocation")
  ).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});
