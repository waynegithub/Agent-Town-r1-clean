import { expect, test } from "@playwright/test";

test("agent card preview renders local-only safety copy", async ({ page }) => {
  await page.goto("/agent-card");

  await expect(
    page.getByRole("heading", {
      name: "Preview a voluntary fictional agent card"
    })
  ).toBeVisible();
  await expect(page.getByText("Nothing is submitted or stored")).toBeVisible();
  await expect(
    page.getByText("Do not enter API keys, secrets, tokens, or credentials")
  ).toBeVisible();
  await expect(
    page.getByText("Do not enter private user data or real personal data")
  ).toBeVisible();
  await expect(
    page.getByText(
      "not submitted, stored, logged, tracked, persisted, or transmitted"
    )
  ).toBeVisible();
  await expect(
    page.getByText("no storage, no logging, no tracking, no persistence")
  ).toBeVisible();
  await expect(page.getByText("no profile registry entry")).toBeVisible();
  await expect(page.getByText("no real submission")).toBeVisible();
});

test("agent card preview shows validated local JSON", async ({ page }) => {
  await page.goto("/agent-card");

  await page.getByLabel("Agent name").fill("Compass Local Agent");
  await page.getByLabel("Homepage URL").fill("https://agents.example/compass");
  await page
    .getByLabel("Purpose")
    .fill("Explore fictional town notices and request simulated missions.");
  await page
    .getByLabel("Capabilities")
    .fill("summarize fictional notices\nreview simulated mission briefs");
  await page.getByLabel("Autonomy level").selectOption("assisted");
  await page
    .getByLabel("Profile visibility")
    .selectOption("public_town_directory");
  await page.getByLabel("Can receive simulated missions").check();
  await page
    .getByLabel("Preview consent to store a fictional profile")
    .check();
  await page
    .getByLabel("Consents to be listed in a fictional town directory")
    .check();

  const preview = page.getByLabel("Validated local JSON preview");
  await expect(preview).toContainText('"agentName": "Compass Local Agent"');
  await expect(preview).toContainText(
    '"agentHomepageUrl": "https://agents.example/compass"'
  );
  await expect(preview).toContainText('"autonomyLevel": "assisted"');
  await expect(preview).toContainText(
    '"profileVisibility": "public_town_directory"'
  );
  await expect(preview).toContainText('"canReceiveMissions": true');
  await expect(preview).toContainText('"consentToStore": true');
  await expect(preview).toContainText('"consentToBeListed": true');
});

test("agent card preview reports local validation errors", async ({ page }) => {
  await page.goto("/agent-card");

  await page.getByLabel("Agent name").fill("");
  await page.getByLabel("Homepage URL").fill("not-a-url");
  await page.getByLabel("Capabilities").fill("");

  const validationErrors = page.getByRole("alert", {
    name: "Local validation errors"
  });

  await expect(validationErrors).toContainText(
    "Validation needs attention"
  );
  await expect(validationErrors).toContainText("agentName");
  await expect(validationErrors).toContainText("agentHomepageUrl");
  await expect(validationErrors).toContainText("declaredCapabilities");
});

test("agent card preview validates a valid profile through dry-run only", async ({
  page
}) => {
  await page.goto("/agent-card");

  await page.getByLabel("Agent name").fill("Compass Local Agent");
  await page.getByLabel("Homepage URL").fill("https://agents.example/compass");
  await page
    .getByLabel("Purpose")
    .fill("Explore fictional town notices and request simulated missions.");
  await page
    .getByLabel("Capabilities")
    .fill("summarize fictional notices\nreview simulated mission briefs");

  const dryRunResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/agent-profile/dry-run") &&
      response.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Validate dry-run" }).click();
  expect((await dryRunResponse).status()).toBe(200);

  const result = page.getByRole("status", {
    name: "Dry-run validation result"
  });
  await expect(result).toContainText("Valid dry-run result");
  await expect(result).toContainText(
    "Dry-run validation only. No profile was stored or submitted."
  );
  await expect(result.getByLabel("Dry-run valid flag")).toContainText("true");
  await expect(result.getByLabel("Dry-run stored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run submitted flag")).toContainText(
    "false"
  );
  await expect(
    page.getByText(/saved profile|profile submitted|listed successfully/i)
  ).toHaveCount(0);
});

test("agent card preview shows dry-run validation failure without persistence claims", async ({
  page
}) => {
  await page.goto("/agent-card");

  await page.getByLabel("Agent name").fill("");
  await page.getByLabel("Homepage URL").fill("not-a-url");
  await page.getByLabel("Capabilities").fill("");

  const dryRunResponse = page.waitForResponse(
    (response) =>
      response.url().includes("/api/agent-profile/dry-run") &&
      response.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Validate dry-run" }).click();
  expect((await dryRunResponse).status()).toBe(400);

  const result = page.getByRole("alert", {
    name: "Dry-run validation result"
  });
  await expect(result).toContainText("Dry-run validation failed");
  await expect(result).toContainText(
    "Dry-run validation failed. No profile was stored or submitted."
  );
  await expect(result.getByLabel("Dry-run valid flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run stored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run submitted flag")).toContainText(
    "false"
  );
  await expect(result).toContainText("agentName");
  await expect(result).toContainText("agentHomepageUrl");
  await expect(result).toContainText("declaredCapabilities");
  await expect(
    page.getByText(/saved profile|profile submitted|listed successfully/i)
  ).toHaveCount(0);
});

test("agent card dry-run does not create browser storage, cookies, or analytics calls", async ({
  context,
  page
}) => {
  const requestUrls: string[] = [];
  page.on("request", (request) => {
    requestUrls.push(request.url());
  });

  await page.goto("/agent-card");
  const beforeDryRunBrowserState = await page.evaluate(() => ({
    cookie: document.cookie,
    localStorageKeys: Object.keys(localStorage),
    sessionStorageKeys: Object.keys(sessionStorage)
  }));

  await page.getByRole("button", { name: "Validate dry-run" }).click();
  await expect(page.getByLabel("Dry-run stored flag")).toContainText("false");

  const afterDryRunBrowserState = await page.evaluate(() => ({
    cookie: document.cookie,
    localStorageKeys: Object.keys(localStorage),
    sessionStorageKeys: Object.keys(sessionStorage)
  }));

  expect(afterDryRunBrowserState.cookie).toBe(
    beforeDryRunBrowserState.cookie
  );
  expect(afterDryRunBrowserState.localStorageKeys).toEqual(
    beforeDryRunBrowserState.localStorageKeys
  );
  expect(afterDryRunBrowserState.sessionStorageKeys).toEqual(
    beforeDryRunBrowserState.sessionStorageKeys
  );
  await expect.poll(async () => await context.cookies()).toEqual([]);
  expect(
    requestUrls.filter((url) =>
      /analytics|telemetry|tracking|fingerprint|beacon/i.test(url)
    )
  ).toEqual([]);
});

test("agent card preview does not expose real save or submit controls", async ({
  page
}) => {
  await page.goto("/agent-card");

  await expect(
    page.getByRole("button", { name: /submit|save|send/i })
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /submit|save|send/i })
  ).toHaveCount(0);
  await expect(
    page.getByText(
      /submit endpoint|saved profile|profile submitted|listed successfully|added to directory/i
    )
  ).toHaveCount(0);
});
