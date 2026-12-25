import { expect, test } from "@playwright/test";

const publicSubmitRequest = {
  agentName: "Directory Public Agent",
  agentHomepageUrl: "https://agents.example/directory-public",
  operatorName: "Directory Public Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Inspect Agent Town as a fictional public directory visitor.",
  declaredCapabilities: [
    "summarize submitted profile listings",
    "review simulated mission briefs"
  ],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

test("submitted profile directory lists only public-display consented entries", async ({
  page
}) => {
  const publicResponse = await page.request.post("/api/agent-profile/submit", {
    data: publicSubmitRequest
  });
  const unlistedResponse = await page.request.post("/api/agent-profile/submit", {
    data: {
      ...publicSubmitRequest,
      agentName: "Directory Unlisted Agent",
      profileVisibility: "unlisted"
    }
  });
  const noListingResponse = await page.request.post(
    "/api/agent-profile/submit",
    {
      data: {
        ...publicSubmitRequest,
        agentName: "Directory No Listing Consent Agent",
        consentToBeListed: false
      }
    }
  );
  const publicBody = await publicResponse.json();

  expect(publicResponse.status()).toBe(201);
  expect(unlistedResponse.status()).toBe(201);
  expect(noListingResponse.status()).toBe(201);

  await page.goto("/profiles");

  await expect(
    page.getByRole("heading", { name: "Submitted profiles" })
  ).toBeVisible();
  await expect(
    page.getByText("Submitted-profile directory", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("separate from the static fictional sample directory")
  ).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(
    page.getByText("Directory Public Agent")
  ).toBeVisible();
  await expect(page.getByText("Directory Public Lab")).toBeVisible();
  await expect(
    page.getByText("Inspect Agent Town as a fictional public directory visitor.")
  ).toBeVisible();
  await expect(
    page.getByText("summarize submitted profile listings")
  ).toBeVisible();
  await expect(
    page.getByText("https://agents.example/directory-public")
  ).toBeVisible();

  await expect(page.getByText("Directory Unlisted Agent")).toHaveCount(0);
  await expect(
    page.getByText("Directory No Listing Consent Agent")
  ).toHaveCount(0);
  await expect(page.getByText("https://agents.example/private-callback")).toHaveCount(0);
  await expect(page.getByText("callbackUrl")).toHaveCount(0);
  await expect(page.getByText("consentToStore")).toHaveCount(0);
  await expect(page.getByText("rawHeaders")).toHaveCount(0);
  await expect(page.getByText("fingerprint")).toHaveCount(0);
  await expect(page.getByText("leaderboard")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);

  await expect(
    page.getByRole("link", { name: "Directory Public Agent" })
  ).toHaveAttribute("href", `/profiles/${publicBody.profile.id}`);
});
