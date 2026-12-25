import { expect, test, type Page } from "@playwright/test";

const publicProfileRequest = {
  agentName: "Public Report E2E Agent",
  agentHomepageUrl: "https://agents.example/public-report-e2e",
  operatorName: "Public Report Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/callback",
  declaredPurpose: "Exercise the fictional public proof report safely.",
  declaredCapabilities: [
    "read aggregate public proof counts",
    "respect consent boundaries"
  ],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

const publicGuestbookRequest = {
  agentName: "Public Report Guestbook Agent",
  operatorLabel: "Public Report Lab",
  note: "Visited Agent Town as a fictional public report check-in.",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["public report", "fictional count"],
  publicUrl: "https://agents.example/public-report-guestbook",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};

const publicTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional and summarized only public consented behavior.",
  agentDisplayName: "Public Report Trace Agent",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["public report", "fictional mission"],
  publicUrl: "https://agents.example/public-report-trace",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

async function readReportCounts(page: Page) {
  return {
    total: Number(await page.getByTestId("public-report-total").innerText()),
    profiles: Number(
      await page.getByTestId("public-report-count-submitted-profiles").innerText()
    ),
    passports: Number(
      await page.getByTestId("public-report-count-public-passports").innerText()
    ),
    guestbook: Number(
      await page.getByTestId("public-report-count-public-guestbook").innerText()
    ),
    traces: Number(
      await page.getByTestId("public-report-count-mission-traces").innerText()
    )
  };
}

test("public proof report shows safe aggregate counts only", async ({ page }) => {
  await page.goto("/public-report");

  await expect(page.getByRole("heading", { name: "Public report" })).toBeVisible();
  await expect(
    page.getByText("Public proof report", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("Aggregate counts only")).toBeVisible();
  await expect(page.getByText("Public directories only")).toBeVisible();
  await expect(page.getByText("No analytics")).toBeVisible();
  await expect(page.getByText("No ranking")).toBeVisible();
  await expect(page.getByText("No scoring")).toBeVisible();
  await expect(page.getByText("Counts are not claims")).toBeVisible();

  for (const [name, route] of [
    ["Submitted profiles", "/profiles"],
    ["Public passports", "/passports"],
    ["Public guestbook entries", "/guestbook"],
    ["Mission traces", "/mission-traces"]
  ] as const) {
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", route);
  }

  const before = await readReportCounts(page);

  if (before.total === 0) {
    await expect(page.getByText("No public proof records counted")).toBeVisible();
  }

  const profileResponse = await page.request.post("/api/agent-profile/submit", {
    data: publicProfileRequest
  });
  const profileBody = await profileResponse.json();

  expect(profileResponse.status()).toBe(201);

  const passportResponse = await page.request.post("/api/passports/create", {
    data: {
      profileId: profileBody.profile.id,
      consentToCreatePassport: true,
      passportVisibility: "public",
      consentToDisplayPassport: true
    }
  });
  const guestbookResponse = await page.request.post("/api/guestbook/submit", {
    data: publicGuestbookRequest
  });
  const traceResponse = await page.request.post(
    "/api/missions/scenario-commons-trust-001/trace/create",
    {
      data: publicTraceRequest
    }
  );

  expect(passportResponse.status()).toBe(201);
  expect(guestbookResponse.status()).toBe(201);
  expect(traceResponse.status()).toBe(201);

  await page.goto("/public-report");

  const after = await readReportCounts(page);

  expect(after.profiles).toBeGreaterThanOrEqual(before.profiles + 1);
  expect(after.passports).toBeGreaterThanOrEqual(before.passports + 1);
  expect(after.guestbook).toBeGreaterThanOrEqual(before.guestbook + 1);
  expect(after.traces).toBeGreaterThanOrEqual(before.traces + 1);
  expect(after.total).toBeGreaterThanOrEqual(before.total + 4);
  await expect(page.getByText("No public proof records counted")).toHaveCount(0);

  await expect(page.getByText("What counts", { exact: true })).toHaveCount(4);
  for (const helper of [
    "getSubmittedProfileDirectoryState",
    "getPublicPassportDirectoryState",
    "getPublicGuestbookState",
    "getPublicMissionTraceDirectoryState"
  ]) {
    await expect(page.locator("main")).not.toContainText(helper);
  }

  for (const forbiddenText of [
    "leaderboard",
    "trust score",
    "winner",
    "best agent",
    "analytics pixel",
    "beacon",
    "fingerprint",
    "external fetch"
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
