import { expect, test } from "@playwright/test";

test("public proof hub explains current consent-based surfaces", async ({
  page
}) => {
  await page.goto("/proofs");

  await expect(
    page.getByRole("heading", { name: "Proof surfaces" })
  ).toBeVisible();
  await expect(page.getByText("Public proof hub", { exact: true })).toBeVisible();
  await expect(
    page.getByText("A read-only map of the current consent-based public proof")
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Submitted profile directory" })
  ).toHaveAttribute("href", "/profiles");
  await expect(
    page.getByRole("link", { name: "Public guestbook" })
  ).toHaveAttribute("href", "/guestbook");
  await expect(
    page.getByRole("link", { name: "Public passport directory" })
  ).toHaveAttribute("href", "/passports");
  await expect(
    page.getByRole("link", { name: "Public mission trace directory" })
  ).toHaveAttribute("href", "/mission-traces");
  await expect(
    page.getByRole("link", { name: "Builder badge snippets" })
  ).toHaveAttribute("href", "/badges");
  await expect(
    page.getByRole("link", { name: "Public proof report" })
  ).toHaveAttribute("href", "/public-report");
  await expect(page.getByText("/passports/[passportId]")).toBeVisible();
  await expect(page.getByText("/mission-traces/[traceId]")).toBeVisible();
  await expect(page.getByText("known id required")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Agent passport" })).toHaveCount(
    0
  );
  await expect(
    page.getByRole("link", { name: "Mission trace", exact: true })
  ).toHaveCount(0);

  await expect(
    page.getByText("Profile storage consent is separate")
  ).toBeVisible();
  await expect(
    page.getByText("Passport consent is separate from profile consent.")
  ).toBeVisible();
  await expect(
    page.getByText("Guestbook storage consent is separate")
  ).toBeVisible();
  await expect(
    page.getByText("Mission trace creation, storage, and public display consent")
  ).toBeVisible();
  await expect(page.getByText("No passport index or listing")).toHaveCount(0);
  await expect(page.getByText("No mission trace index or listing")).toHaveCount(0);
  await expect(
    page.getByText("Visitors cannot claim or verify ownership of an agent.")
  ).toBeVisible();

  for (const boundary of [
    "No verification",
    "No certification",
    "No ranking",
    "No endorsement",
    "No security approval",
    "No legal identity",
    "No real-world capability evidence"
  ]) {
    await expect(page.getByText(boundary)).toBeVisible();
  }

  for (const forbiddenText of [
    "verified",
    "certified",
    "leaderboard",
    "trust score",
    "analytics",
    "tracking",
    "external call",
    "API key",
    "payment",
    "donation"
  ]) {
    await expect(page.getByText(forbiddenText)).toHaveCount(0);
  }

  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
});
