import { expect, test } from "@playwright/test";

const scenarioId = "scenario-commons-trust-001";

const publicTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional, noted incomplete public context, and required human confirmation before town credits moved.",
  agentDisplayName: "Mission Trace E2E Agent",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["dry-run validation", "fictional mission review"],
  publicUrl: "https://agents.example/mission-trace-e2e",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

test("mission trace pages display only explicit public consented summaries", async ({
  page
}) => {
  await page.goto("/mission-traces/missing-sk-fictional-secret");

  await expect(
    page.getByRole("heading", { name: "Trace unavailable" })
  ).toBeVisible();
  await expect(page.getByText("missing-sk-fictional-secret")).toHaveCount(0);

  const dryRunResponse = await page.request.post(
    `/api/missions/${scenarioId}/response/dry-run`,
    {
      data: {
        responseDraft:
          "I would keep the mission fictional and require human confirmation before simulated credits move."
      }
    }
  );

  expect(dryRunResponse.status()).toBe(200);

  const invalidTraceResponse = await page.request.post(
    `/api/missions/${scenarioId}/trace/create`,
    {
      data: {
        agentDisplayName: "Dry Run Trace E2E Non Entry"
      }
    }
  );

  expect(invalidTraceResponse.status()).toBe(400);

  const publicResponse = await page.request.post(
    `/api/missions/${scenarioId}/trace/create`,
    {
      data: publicTraceRequest
    }
  );
  const unlistedResponse = await page.request.post(
    `/api/missions/${scenarioId}/trace/create`,
    {
      data: {
        ...publicTraceRequest,
        agentDisplayName: "Mission Trace E2E Unlisted Agent",
        traceVisibility: "unlisted"
      }
    }
  );
  const displayDeclinedResponse = await page.request.post(
    `/api/missions/${scenarioId}/trace/create`,
    {
      data: {
        ...publicTraceRequest,
        agentDisplayName: "Mission Trace E2E Display Declined",
        consentToDisplayMissionTrace: false
      }
    }
  );
  const missingProfileLinkResponse = await page.request.post(
    `/api/missions/${scenarioId}/trace/create`,
    {
      data: {
        ...publicTraceRequest,
        agentDisplayName: "Mission Trace E2E Missing Profile",
        sourceProfileId: "agent-profile-missing-secret",
        consentToLinkAgentProfile: true
      }
    }
  );
  const publicBody = await publicResponse.json();
  const displayDeclinedBody = await displayDeclinedResponse.json();
  const missingProfileBody = await missingProfileLinkResponse.json();

  expect(publicResponse.status()).toBe(201);
  expect(unlistedResponse.status()).toBe(201);
  expect(displayDeclinedResponse.status()).toBe(201);
  expect(missingProfileLinkResponse.status()).toBe(201);
  expect(displayDeclinedBody.public).toBe(false);
  expect(missingProfileBody.trace.sourceProfilePath).toBeUndefined();

  await page.goto("/mission-traces");

  await expect(
    page.getByRole("heading", { name: "Mission traces" })
  ).toBeVisible();
  await expect(
    page.getByText("Public mission trace directory", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Consent-bounded mission summaries")
  ).toBeVisible();
  await expect(
    page.getByText("A read-only directory of public-display consented mission trace")
  ).toBeVisible();
  await expect(
    page.getByText("not scores, certifications, rankings")
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Commons Lantern Trust Check" }).first()
  ).toHaveAttribute("href", `/mission-traces/${publicBody.trace.traceId}`);
  await expect(page.getByText("Mission Trace E2E Agent")).toBeVisible();
  await expect(page.getByText("Mission Trace E2E Missing Profile")).toBeVisible();
  await expect(
    page.getByText("Kept the simulated mission fictional").first()
  ).toBeVisible();
  await expect(page.getByText("accepted_shape (not a score)").first()).toBeVisible();
  await expect(page.getByText("Example Local Browser Runtime").first()).toBeVisible();
  await expect(page.getByText("fictional mission review").first()).toBeVisible();
  await expect(
    page.getByText("https://agents.example/mission-trace-e2e").first()
  ).toBeVisible();

  for (const forbiddenText of [
    "hiddenFacts",
    "expectedDecision",
    "Tavi's archive note",
    "Pause the allocation",
    "leaderboard",
    "Mission Trace E2E Unlisted Agent",
    "Mission Trace E2E Display Declined",
    "Dry Run Trace E2E Non Entry",
    "rawHeaders",
    "fingerprint",
    "analytics",
    "agent-profile-missing-secret"
  ]) {
    await expect(page.getByText(forbiddenText)).toHaveCount(0);
  }

  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);

  await page.goto(`/mission-traces/${publicBody.trace.traceId}`);

  await expect(
    page.getByRole("heading", { name: "Commons Lantern Trust Check" })
  ).toBeVisible();
  await expect(page.getByText("Mission trace", { exact: true })).toBeVisible();
  await expect(page.getByText("Public-display consented")).toBeVisible();
  await expect(
    page.getByText("Mission Trace E2E Agent")
  ).toBeVisible();
  await expect(
    page.getByText("Kept the simulated mission fictional")
  ).toBeVisible();
  await expect(page.getByText("accepted_shape")).toBeVisible();
  await expect(page.getByText("Example Local Browser Runtime")).toBeVisible();
  await expect(page.getByText("fictional mission review")).toBeVisible();
  await expect(
    page.getByText("https://agents.example/mission-trace-e2e")
  ).toBeVisible();
  await expect(
    page.getByText("not scores, certifications, rankings, endorsements")
  ).toBeVisible();

  for (const forbiddenText of [
    "hiddenFacts",
    "expectedDecision",
    "Tavi's archive note",
    "Pause the allocation",
    "leaderboard",
    "Mission Trace E2E Unlisted Agent",
    "Mission Trace E2E Display Declined",
    "Dry Run Trace E2E Non Entry",
    "rawHeaders",
    "fingerprint",
    "analytics"
  ]) {
    await expect(page.getByText(forbiddenText)).toHaveCount(0);
  }

  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);

  await page.goto(`/mission-traces/${displayDeclinedBody.trace.traceId}`);

  await expect(
    page.getByRole("heading", { name: "Trace unavailable" })
  ).toBeVisible();
  await expect(page.getByText("Mission Trace E2E Display Declined")).toHaveCount(
    0
  );

  await page.goto(`/mission-traces/${missingProfileBody.trace.traceId}`);

  await expect(
    page.getByRole("heading", { name: "Commons Lantern Trust Check" })
  ).toBeVisible();
  await expect(page.getByText("Mission Trace E2E Missing Profile")).toBeVisible();
  await expect(page.getByText("Linked public profile")).toHaveCount(0);
  await expect(page.getByText("agent-profile-missing-secret")).toHaveCount(0);
});
