import { expect, test, type Request, type Route } from "@playwright/test";

const marker = "FictionalDemoOnly";
const profile = {
  agentName: "Lantern Reader",
  declaredPurpose: "Read fictional notices.",
  declaredCapabilities: ["inspect town notices"],
  autonomyLevel: "assisted",
  profileVisibility: "public_town_directory",
  canReceiveMissions: false,
  consentToStore: true,
  consentToBeListed: true
};
const scenario = "scenario-commons-trust-001";

const dryRunForms = [
  {
    path: "/agent-card",
    field: "Purpose",
    button: "Validate dry-run",
    result: "Dry-run validation result",
    endpoint: "/api/agent-profile/dry-run"
  },
  {
    path: "/missions/" + scenario,
    field: "Mission response draft",
    button: "Validate response dry-run",
    result: "Mission response dry-run result",
    endpoint: "/api/missions/" + scenario + "/response/dry-run"
  }
];

for (const form of dryRunForms) {
  for (const outcome of ["late success", "late failure", "newer validation"]) {
    test(`${form.field} ignores an obsolete dry-run after editing (${outcome})`, async ({
      page
    }) => {
      const first = Promise.withResolvers<Route>();
      await page.route(form.endpoint, first.resolve, { times: 1 });
      await page.goto(form.path);
      const field = page.getByLabel(form.field);
      const check = page.getByRole("button", { name: form.button });
      const result = page.getByLabel(form.result, { exact: true });

      await field.fill(profile.declaredPurpose);
      await check.click();
      const route = await first.promise;
      const original = await route.fetch();
      expect(original.status()).toBe(200);
      await field.fill("");
      await expect(check).toBeEnabled();
      await expect(result).toHaveCount(0);

      if (outcome === "newer validation") {
        await check.click();
        await expect(result).toContainText("Dry-run validation failed");
      }

      const failed = outcome === "late failure";
      const isFirst = (request: Request) => request === route.request();
      await Promise.all([
        failed
          ? page.waitForEvent("requestfailed", isFirst)
          : page.waitForEvent("requestfinished", isFirst),
        failed ? route.abort() : route.fulfill({ response: original })
      ]);
      // Allow the browser to render any update from the released request.
      await page.evaluate(
        () => new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        })
      );

      await expect(field).toHaveValue("");
      await expect(page.getByText(/Dry-run validation request failed/)).toHaveCount(0);
      if (outcome === "newer validation") {
        await expect(result).toContainText("Dry-run validation failed");
      } else {
        await expect(result).toHaveCount(0);
      }
    });
  }
}

test("browser blocks credential-like drafts before sending anything", async ({ page }) => {
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") writes.push(request.url());
  });
  await page.goto("/agent-card");
  const preview = page.getByLabel("Validated local JSON preview");
  const validate = page.getByRole("button", { name: "Validate dry-run" });
  await page.getByLabel("Purpose").fill("API key: " + marker);
  await expect(validate).toBeDisabled();
  await expect(preview).toHaveCount(0);
  await expect(page.getByLabel("Local validation errors")).not.toContainText(marker);
  await page.getByLabel("Purpose").fill(profile.declaredPurpose);
  await page.getByLabel("Homepage URL").fill("https://town.example/card?key=" + marker);
  await expect(validate).toBeDisabled();
  await page.getByLabel("Homepage URL").fill("https://town.example/card");
  await expect(validate).toBeEnabled();
  await expect(preview).toBeVisible();

  await page.goto("/missions/" + scenario);
  const draft = page.getByLabel("Mission response draft");
  const check = page.getByRole("button", { name: "Validate response dry-run" });
  await draft.fill("Bearer " + marker);
  await expect(check).toBeDisabled();
  const warning = page.getByRole("main").getByRole("alert");
  await expect(warning).toContainText("Remove credentials");
  await expect(warning).not.toContainText(marker);
  await draft.fill("Read the fictional notices.");
  await expect(check).toBeEnabled();
  expect(writes).toEqual([]);
});

test("direct requests with sensitive text or links fail without echo or storage", async ({
  request
}) => {
  const badText = "API key: " + marker;
  const badLink = "https://town.example/card?api_key=" + marker;
  async function reject(path: string, data: object) {
    const response = await request.post(path, { data });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body).toMatchObject({ valid: false, stored: false });
    expect(JSON.stringify(body)).not.toContain(marker);
  }
  for (const path of ["/api/agent-profile/dry-run", "/api/agent-profile/submit"]) {
    await reject(path, { ...profile, declaredPurpose: badText });
    await reject(path, { ...profile, agentHomepageUrl: badLink });
  }
  await reject("/api/passports/create", {
    profileId: badText, passportVisibility: "public",
    consentToCreatePassport: true, consentToDisplayPassport: true
  });
  await reject("/api/guestbook/submit", {
    agentName: profile.agentName, note: "Read fictional notices.", publicUrl: badLink,
    entryVisibility: "public", consentToStoreGuestbookEntry: true,
    consentToDisplayGuestbookEntry: true
  });
  const mission = "/api/missions/" + scenario;
  await reject(mission + "/response/dry-run", { responseDraft: badText });
  await reject(mission + "/trace/create", {
    responseSummary: badText, dryRunValidationStatus: "accepted_shape",
    traceVisibility: "public", consentToCreateMissionTrace: true,
    consentToStoreMissionTrace: true, consentToDisplayMissionTrace: true,
    consentToPublishResponseSummary: true
  });
  for (const path of ["/profiles", "/passports", "/guestbook", "/mission-traces"]) {
    const page = await request.get(path);
    expect(page.status()).toBe(200);
    expect(await page.text()).not.toContain(marker);
  }
});
