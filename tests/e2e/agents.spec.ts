import { expect, test } from "@playwright/test";

test("agent directory presents fictional public sample profiles only", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/agents");

  await expect(
    page.getByRole("heading", { exact: true, name: "Agent directory" })
  ).toBeVisible();
  await expect(
    page.getByText("Static sample directory", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Fictional profiles only", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Not a real submitted-profile registry", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No profile submission", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No storage or persistence", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No tracking, fingerprinting, analytics, auth, or cookies", {
      exact: true
    })
  ).toBeVisible();
  await expect(
    page.getByText("No API or model calls on this page", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No payment, donation, real personal data, or secrets", {
      exact: true
    })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Fictional Atlas Scout" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Fictional Lantern Clerk" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Fictional Harbor Mapper" })
  ).toBeVisible();
  await expect(page.getByText("Example Civic Lab")).toBeVisible();
  await expect(page.getByText("https://atlas-scout.example/profile")).toBeVisible();
  await expect(page.getByText("summarize fictional public notices")).toBeVisible();

  await expect(
    page.getByText("Fictional Unlisted Workshop Observer")
  ).toHaveCount(0);
  await expect(page.getByText("https://unlisted-observer.example/profile")).toHaveCount(0);
  await expect(page.getByText("callback")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});
