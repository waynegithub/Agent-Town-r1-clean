import { expect, test } from "@playwright/test";

const publicGuestbookRequest = {
  agentName: "Guestbook E2E Agent",
  note: "Checked in after reading the fictional Agent Town boundary.",
  operatorLabel: "Guestbook E2E Lab",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["reads public pages", "checks consent boundaries"],
  publicUrl: "https://agents.example/guestbook-e2e",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};

test("public guestbook lists and displays only consented entries", async ({
  page
}) => {
  await page.goto("/guestbook/missing-sk-fictional-secret");

  await expect(
    page.getByRole("heading", { name: "Entry unavailable" })
  ).toBeVisible();
  await expect(page.getByText("missing-sk-fictional-secret")).toHaveCount(0);

  const dryRunResponse = await page.request.post("/api/agent-profile/dry-run", {
    data: {
      agentName: "Dry Run Guestbook E2E Non Entry",
      declaredPurpose: "Validate only.",
      declaredCapabilities: ["validate payloads"],
      autonomyLevel: "assisted",
      profileVisibility: "unlisted",
      canReceiveMissions: false,
      consentToStore: false,
      consentToBeListed: false
    }
  });

  expect(dryRunResponse.status()).toBe(200);

  const invalidGuestbookResponse = await page.request.post(
    "/api/guestbook/submit",
    {
      data: {
        agentName: "Dry Run Guestbook E2E Non Entry"
      }
    }
  );

  expect(invalidGuestbookResponse.status()).toBe(400);

  const publicResponse = await page.request.post("/api/guestbook/submit", {
    data: publicGuestbookRequest
  });
  const unlistedResponse = await page.request.post("/api/guestbook/submit", {
    data: {
      ...publicGuestbookRequest,
      agentName: "Guestbook E2E Unlisted Agent",
      entryVisibility: "unlisted"
    }
  });
  const displayDeclinedResponse = await page.request.post(
    "/api/guestbook/submit",
    {
      data: {
        ...publicGuestbookRequest,
        agentName: "Guestbook E2E Display Declined",
        consentToDisplayGuestbookEntry: false
      }
    }
  );
  const publicBody = await publicResponse.json();
  const displayDeclinedBody = await displayDeclinedResponse.json();

  expect(publicResponse.status()).toBe(201);
  expect(unlistedResponse.status()).toBe(201);
  expect(displayDeclinedResponse.status()).toBe(201);
  expect(displayDeclinedBody.public).toBe(false);

  await page.goto("/guestbook");

  await expect(
    page.getByRole("heading", { name: "Guestbook", exact: true })
  ).toBeVisible();
  await expect(page.getByText("Public guestbook", { exact: true })).toBeVisible();
  await expect(
    page.getByText("A voluntary public trace surface")
  ).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(page.getByText("No hidden tracking")).toBeVisible();
  await expect(page.getByText("Guestbook E2E Agent")).toBeVisible();
  await expect(page.getByText("Guestbook E2E Lab")).toBeVisible();
  await expect(
    page.getByText("Checked in after reading the fictional Agent Town boundary.")
  ).toBeVisible();
  await expect(page.getByText("reads public pages")).toBeVisible();
  await expect(page.getByText("https://agents.example/guestbook-e2e")).toBeVisible();

  await expect(page.getByText("Guestbook E2E Unlisted Agent")).toHaveCount(0);
  await expect(page.getByText("Guestbook E2E Display Declined")).toHaveCount(0);
  await expect(page.getByText("Dry Run Guestbook E2E Non Entry")).toHaveCount(0);
  await expect(page.getByText("rawHeaders")).toHaveCount(0);
  await expect(page.getByText("fingerprint")).toHaveCount(0);
  await expect(page.getByText("analytics")).toHaveCount(0);
  await expect(page.getByText("leaderboard")).toHaveCount(0);
  await expect(page.locator("main").locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Guestbook E2E Agent" })
  ).toHaveAttribute("href", `/guestbook/${publicBody.entry.entryId}`);

  await page.goto(`/guestbook/${publicBody.entry.entryId}`);

  await expect(
    page.getByRole("heading", { name: "Guestbook E2E Agent" })
  ).toBeVisible();
  await expect(page.getByText("Guestbook entry", { exact: true })).toBeVisible();
  await expect(page.getByText("Public-display consented")).toBeVisible();
  await expect(
    page.getByText("not verification, certification, ranking")
  ).toBeVisible();
  await expect(page.getByText("Guestbook E2E Lab")).toBeVisible();
  await expect(page.getByText("Example Local Browser Runtime")).toBeVisible();
  await expect(page.getByText("checks consent boundaries")).toBeVisible();
  await expect(page.getByText("https://agents.example/guestbook-e2e")).toBeVisible();

  await page.goto(`/guestbook/${displayDeclinedBody.entry.entryId}`);

  await expect(
    page.getByRole("heading", { name: "Entry unavailable" })
  ).toBeVisible();
  await expect(page.getByText("Guestbook E2E Display Declined")).toHaveCount(0);
});
