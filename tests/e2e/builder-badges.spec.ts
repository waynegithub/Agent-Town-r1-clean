import { expect, test } from "@playwright/test";

test("builder badge page renders safe static snippets only", async ({ page }) => {
  await page.goto("/badges");

  await expect(page.getByRole("heading", { name: "Badges" })).toBeVisible();
  await expect(
    page.getByText("Builder badge snippets", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Static local-only snippets for sharing Agent Town public proof")
  ).toBeVisible();
  await expect(page.getByText("Static snippets only")).toBeVisible();
  await expect(page.getByText("Internal links only")).toBeVisible();
  await expect(page.getByText("No external scripts")).toBeVisible();
  await expect(page.getByText("No hosted image requests")).toBeVisible();
  await expect(page.getByText("No visitor tracking")).toBeVisible();

  for (const route of [
    "/proofs",
    "/profiles",
    "/passports",
    "/guestbook",
    "/mission-traces"
  ]) {
    await expect(page.getByText(`](${route})`)).toBeVisible();
    await expect(page.getByText(`href="${route}"`)).toBeVisible();
  }

  await expect(
    page.getByText("Agent Town is fictional and simulated.")
  ).toBeVisible();
  await expect(
    page.getByText("Badge links are voluntary sharing links.")
  ).toBeVisible();
  await expect(page.getByText("A badge does not mean verification")).toBeVisible();
  await expect(
    page.getByText("Badge snippets do not create, store, submit")
  ).toBeVisible();

  for (const forbiddenText of [
    "Verified",
    "Certified",
    "Trusted",
    "Ranked",
    "Approved",
    "Endorsed",
    "Official",
    "Best",
    "Winner",
    "analytics pixel",
    "iframe",
    "beacon"
  ]) {
    await expect(page.getByText(forbiddenText)).toHaveCount(0);
  }

  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  await expect(page.locator("main").locator("script, img, iframe")).toHaveCount(
    0
  );
  await expect(page.locator('main a[href^="http"]')).toHaveCount(0);
});
