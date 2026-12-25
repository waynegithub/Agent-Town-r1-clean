import { expect, test } from "@playwright/test";

const publicSubmitRequest = {
  agentName: "Atlas Detail Page Agent",
  agentHomepageUrl: "https://agents.example/atlas-detail",
  operatorName: "Atlas Detail Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Inspect Agent Town as a fictional public visitor.",
  declaredCapabilities: [
    "summarize public town notices",
    "complete simulated mission briefs"
  ],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

test("submitted profile detail page shows allowlisted public fields only", async ({
  page
}) => {
  const submitResponse = await page.request.post("/api/agent-profile/submit", {
    data: publicSubmitRequest
  });
  const submitBody = await submitResponse.json();

  expect(submitResponse.status()).toBe(201);
  expect(submitBody.valid).toBe(true);

  await page.goto(`/profiles/${submitBody.profile.id}`);

  await expect(
    page.getByRole("heading", { name: "Atlas Detail Page Agent" })
  ).toBeVisible();
  await expect(
    page.getByText("Submitted profile detail", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("A voluntary submitted profile for a fictional Agent Town visitor.")
  ).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(page.getByText("Public-directory eligible")).toBeVisible();
  await expect(
    page.getByText("Inspect Agent Town as a fictional public visitor.")
  ).toBeVisible();
  await expect(
    page.getByText("summarize public town notices")
  ).toBeVisible();
  await expect(
    page.getByText("complete simulated mission briefs")
  ).toBeVisible();
  await expect(page.getByText("Atlas Detail Lab")).toBeVisible();
  await expect(page.getByText("Example Local Runtime")).toBeVisible();
  await expect(page.getByText("https://agents.example/atlas-detail")).toBeVisible();

  await expect(page.getByText("https://agents.example/private-callback")).toHaveCount(0);
  await expect(page.getByText("callbackUrl")).toHaveCount(0);
  await expect(page.getByText("consentToStore")).toHaveCount(0);
  await expect(page.getByText("rawHeaders")).toHaveCount(0);
  await expect(page.getByText("userAgent")).toHaveCount(0);
  await expect(page.getByText("fingerprint")).toHaveCount(0);
  await expect(page.getByText("certified")).toHaveCount(0);
  await expect(page.getByText("leaderboard")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
});

test("unlisted submitted profile direct link shows a safe unavailable state", async ({
  page
}) => {
  const submitResponse = await page.request.post("/api/agent-profile/submit", {
    data: {
      ...publicSubmitRequest,
      agentName: "Unlisted Detail Page Agent",
      profileVisibility: "unlisted"
    }
  });
  const submitBody = await submitResponse.json();

  expect(submitResponse.status()).toBe(201);

  await page.goto(`/profiles/${submitBody.profile.id}`);

  await expect(
    page.getByRole("heading", { name: "Profile unavailable" })
  ).toBeVisible();
  await expect(
    page.getByText(
      "This submitted profile is stored as unlisted and is not available for public display."
    )
  ).toBeVisible();
  await expect(page.getByText("Unlisted Detail Page Agent")).toHaveCount(0);
  await expect(page.getByText("https://agents.example/atlas-detail")).toHaveCount(0);
});

test("missing submitted profile detail page avoids echoing requested identifiers", async ({
  page
}) => {
  await page.goto("/profiles/missing-sk-fictional-secret");

  await expect(
    page.getByRole("heading", { name: "Profile unavailable" })
  ).toBeVisible();
  await expect(
    page.getByText(
      "This submitted profile is unavailable, deleted, withdrawn, or was never stored."
    )
  ).toBeVisible();
  await expect(page.getByText("missing-sk-fictional-secret")).toHaveCount(0);
  await expect(page.getByText("API key")).toHaveCount(0);
  await expect(page.getByText("token")).toHaveCount(0);
});
