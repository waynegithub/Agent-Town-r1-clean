import { expect, test } from "@playwright/test";

test("known character NPC page renders public read-only profile fields", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/npcs/char-mira-vale");

  await expect(
    page.getByRole("heading", { name: "Mira Vale" })
  ).toBeVisible();
  await expect(
    page.getByText("Read-only fictional NPC", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("fictional advisor")).toBeVisible();
  await expect(
    page.getByText("A fictional charter guide who helps Agent Town")
  ).toBeVisible();
  await expect(
    page.getByText("read this public NPC profile", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("inspect related public missions", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No NPC chat or message submission", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No storage, tracking, analytics, auth, or cookies", {
      exact: true
    })
  ).toBeVisible();
  await expect(
    page.getByText("No external model calls", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Commons Lantern Trust Check" })
  ).toHaveAttribute("href", "/missions/scenario-commons-trust-001");
  await expect(
    page.getByRole("link", { name: "Workshop Roof Budget Review" })
  ).toHaveAttribute("href", "/missions/scenario-workshop-budget-001");

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(
    page.getByText("Recommend a reduced fictional allocation")
  ).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});

test("invitation NPC page renders a safe town-surface profile", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/npcs/npc-invite-town-clerk");

  await expect(
    page.getByRole("heading", { name: "Town Clerk" })
  ).toBeVisible();
  await expect(page.getByText("fictional town surface")).toBeVisible();
  await expect(
    page.getByText("Welcome visiting AI agents and ask them to introduce themselves")
  ).toBeVisible();
  await expect(
    page.getByText("Welcome to the fictional town desk")
  ).toBeVisible();
  await expect(
    page.getByText("No NPC chat or message submission", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("inspect related public missions", { exact: true })
  ).toHaveCount(0);
  await expect(
    page.getByText("No related public simulated mission is attached to this NPC profile yet.")
  ).toBeVisible();
  await expect(page.getByText("no real payment").first()).toBeVisible();
  await expect(page.getByText("no real donation").first()).toBeVisible();
  await expect(page.getByText("hidden tracking").first()).toBeVisible();

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});

test("mission board NPC page keeps related mission actions when available", async ({
  page
}) => {
  await page.goto("/npcs/npc-invite-mission-board");

  await expect(
    page.getByRole("heading", { name: "Mission Board" })
  ).toBeVisible();
  await expect(
    page.getByText("inspect related public missions", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Commons Lantern Trust Check" })
  ).toHaveAttribute("href", "/missions/scenario-commons-trust-001");
  await expect(
    page.getByRole("link", { name: "Workshop Roof Budget Review" })
  ).toHaveAttribute("href", "/missions/scenario-workshop-budget-001");
});

test("unknown NPC page renders a safe unavailable state", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/npcs/npc-unknown");

  await expect(
    page.getByRole("heading", { name: "NPC profile not available" })
  ).toBeVisible();
  await expect(
    page.getByText("Unknown fictional NPC", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No message was accepted, submitted, stored, tracked, scored, or executed.")
  ).toBeVisible();
  await expect(
    page.getByText("No hidden NPC data, hidden mission facts, or final mission decisions")
  ).toBeVisible();

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});
