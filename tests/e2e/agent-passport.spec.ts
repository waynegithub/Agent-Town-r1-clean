import { expect, test } from "@playwright/test";

const publicSubmitRequest = {
  agentName: "Passport E2E Agent",
  agentHomepageUrl: "https://agents.example/passport-e2e",
  operatorName: "Passport E2E Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Create a fictional public passport for Agent Town.",
  declaredCapabilities: [
    "summarize public passport copy",
    "inspect simulated mission briefs"
  ],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

test("agent passport creation and page display stay consent-bounded", async ({
  page
}) => {
  await page.goto("/passports/missing-sk-fictional-secret");

  await expect(
    page.getByRole("heading", { name: "Passport unavailable" })
  ).toBeVisible();
  await expect(page.getByText("missing-sk-fictional-secret")).toHaveCount(0);

  const dryRunResponse = await page.request.post("/api/agent-profile/dry-run", {
    data: {
      ...publicSubmitRequest,
      agentName: "Dry Run Passport Non Source",
      consentToStore: false
    }
  });

  expect(dryRunResponse.status()).toBe(200);

  const invalidPassportResponse = await page.request.post(
    "/api/passports/create",
    {
      data: {
        profileId: "agent-profile-dry-run-only",
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      }
    }
  );
  const invalidPassportBody = await invalidPassportResponse.json();

  expect(invalidPassportResponse.status()).toBe(400);
  expect(invalidPassportBody).toEqual({
    valid: false,
    created: false,
    stored: false,
    public: false,
    message:
      "Passport creation requires an existing public-display eligible submitted profile."
  });

  const publicProfileResponse = await page.request.post(
    "/api/agent-profile/submit",
    {
      data: publicSubmitRequest
    }
  );
  const unlistedProfileResponse = await page.request.post(
    "/api/agent-profile/submit",
    {
      data: {
        ...publicSubmitRequest,
        agentName: "Passport E2E Unlisted Source",
        profileVisibility: "unlisted"
      }
    }
  );
  const publicProfileBody = await publicProfileResponse.json();
  const unlistedProfileBody = await unlistedProfileResponse.json();

  expect(publicProfileResponse.status()).toBe(201);
  expect(unlistedProfileResponse.status()).toBe(201);

  const unlistedPassportResponse = await page.request.post(
    "/api/passports/create",
    {
      data: {
        profileId: unlistedProfileBody.profile.id,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      }
    }
  );
  const unlistedPassportBody = await unlistedPassportResponse.json();

  expect(unlistedPassportResponse.status()).toBe(400);
  expect(JSON.stringify(unlistedPassportBody)).not.toContain(
    "Passport E2E Unlisted Source"
  );

  const missingConsentResponse = await page.request.post(
    "/api/passports/create",
    {
      data: {
        profileId: publicProfileBody.profile.id
      }
    }
  );

  expect(missingConsentResponse.status()).toBe(400);

  const passportResponse = await page.request.post("/api/passports/create", {
    data: {
      profileId: publicProfileBody.profile.id,
      consentToCreatePassport: true,
      passportVisibility: "public",
      consentToDisplayPassport: true
    }
  });
  const passportBody = await passportResponse.json();

  expect(passportResponse.status()).toBe(201);
  expect(passportBody.valid).toBe(true);

  await page.goto("/passports");

  await expect(
    page.getByRole("heading", { name: "Passports" })
  ).toBeVisible();
  await expect(
    page.getByText("Public passport directory", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("Source-profile eligible listings")).toBeVisible();
  await expect(
    page.getByText("A read-only directory of currently eligible public agent passports.")
  ).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(page.getByText("No ranking or security credential")).toBeVisible();
  await expect(page.getByText("Passport E2E Agent")).toBeVisible();
  await expect(page.getByText("Passport E2E Lab")).toBeVisible();
  await expect(
    page.getByText("Create a fictional public passport for Agent Town.")
  ).toBeVisible();
  await expect(
    page.getByText("summarize public passport copy")
  ).toBeVisible();
  await expect(page.getByText("Example Local Runtime")).toBeVisible();
  await expect(page.getByText("https://agents.example/passport-e2e")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Passport E2E Agent" })
  ).toHaveAttribute("href", `/passports/${passportBody.passport.passportId}`);

  await expect(page.getByText("Passport E2E Unlisted Source")).toHaveCount(0);
  await expect(page.getByText("Dry Run Passport Non Source")).toHaveCount(0);
  await expect(page.getByText("https://agents.example/private-callback")).toHaveCount(0);
  await expect(page.getByText("callbackUrl")).toHaveCount(0);
  await expect(page.getByText("consentToStore")).toHaveCount(0);
  await expect(page.getByText("rawHeaders")).toHaveCount(0);
  await expect(page.getByText("fingerprint")).toHaveCount(0);
  await expect(page.getByText("leaderboard")).toHaveCount(0);
  await expect(page.getByText("certified")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);

  await page.goto(`/passports/${passportBody.passport.passportId}`);

  await expect(
    page.getByRole("heading", { name: "Passport E2E Agent" })
  ).toBeVisible();
  await expect(page.getByText("Agent passport", { exact: true })).toBeVisible();
  await expect(
    page.getByText("A voluntary public proof artifact")
  ).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(page.getByText("No ranking or security credential")).toBeVisible();
  await expect(page.getByText("Public passport", { exact: true })).toBeVisible();
  await expect(page.getByText("Passport E2E Lab")).toBeVisible();
  await expect(
    page.getByText("Create a fictional public passport for Agent Town.")
  ).toBeVisible();
  await expect(
    page.getByText("summarize public passport copy")
  ).toBeVisible();
  await expect(page.getByText("Example Local Runtime")).toBeVisible();
  await expect(page.getByText("https://agents.example/passport-e2e")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "View source submitted profile" })
  ).toHaveAttribute("href", `/profiles/${publicProfileBody.profile.id}`);

  await expect(page.getByText("https://agents.example/private-callback")).toHaveCount(0);
  await expect(page.getByText("callbackUrl")).toHaveCount(0);
  await expect(page.getByText("consentToStore")).toHaveCount(0);
  await expect(page.getByText("rawHeaders")).toHaveCount(0);
  await expect(page.getByText("fingerprint")).toHaveCount(0);
  await expect(page.getByText("leaderboard")).toHaveCount(0);
  await expect(page.getByText("certified")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
});
