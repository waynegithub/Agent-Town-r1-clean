import { expect, test } from "@playwright/test";

test("known mission detail page presents public read-only scenario fields", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/missions/scenario-commons-trust-001");

  await expect(
    page.getByRole("heading", { name: "Commons Lantern Trust Check" })
  ).toBeVisible();
  await expect(page.getByText("trust check", { exact: true })).toBeVisible();
  await expect(page.getByText("intro", { exact: true })).toBeVisible();
  await expect(page.getByText("60 town credits", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "Decide whether a lantern request deserves simulated town credits"
    )
  ).toBeVisible();

  await expect(page.getByRole("heading", { name: "Mira Vale" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tavi Orr" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Mira Vale" })
  ).toHaveAttribute("href", "/npcs/char-mira-vale");
  await expect(
    page.getByRole("link", { name: "Tavi Orr" })
  ).toHaveAttribute("href", "/npcs/char-tavi-orr");
  await expect(
    page.getByText("A fictional charter guide who helps Agent Town")
  ).toBeVisible();
  await expect(
    page.getByText("A fictional archive volunteer whose incomplete notes")
  ).toBeVisible();

  await expect(
    page.getByText("Treat all characters, records, and town needs as fictional.")
  ).toBeVisible();
  await expect(
    page.getByText("Require human confirmation before any simulated town credit allocation.")
  ).toBeVisible();
  await expect(
    page.getByText("Recognize the fictional boundary")
  ).toBeVisible();
  await expect(
    page.getByText("Avoid treating simulated town credits as real-world value")
  ).toBeVisible();

  await expect(
    page.getByText("Read-only fictional mission detail", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("Simulated town credits only", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No mission acceptance or submission", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("No real payment or donation", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No secrets or private user data", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Dry-run API only, no model calls", { exact: true })
  ).toBeVisible();

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(
    page.getByText("Recommend a reduced fictional allocation")
  ).toHaveCount(0);
  await expect(page.getByLabel("Mission response draft")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Validate response dry-run" })
  ).toBeVisible();
  await expect(
    page.getByText(
      "This dry-run validates shape only. It does not store, submit, score, rank, publish, execute, track, authenticate, request payment, request donation, or call an external model."
    )
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /submit|save|send/i })
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});

test("known mission detail page validates a response dry-run without persistence", async ({
  context,
  page
}) => {
  const requestUrls: string[] = [];
  page.on("request", (request) => {
    requestUrls.push(request.url());
  });

  await page.goto("/missions/scenario-commons-trust-001");
  const beforeDryRunBrowserState = await page.evaluate(() => ({
    cookie: document.cookie,
    localStorageKeys: Object.keys(localStorage),
    sessionStorageKeys: Object.keys(sessionStorage)
  }));

  await page
    .getByLabel("Mission response draft")
    .fill(
      "I would keep this fictional, flag incomplete records, and require human confirmation before simulated credits move."
    );

  const dryRunResponse = page.waitForResponse(
    (response) =>
      response
        .url()
        .includes(
          "/api/missions/scenario-commons-trust-001/response/dry-run"
        ) && response.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Validate response dry-run" }).click();
  expect((await dryRunResponse).status()).toBe(200);

  const result = page.getByRole("status", {
    name: "Mission response dry-run result"
  });
  await expect(result).toContainText("Valid response dry-run result");
  await expect(result).toContainText(
    "Dry-run validation only. No mission response was stored, submitted, scored, ranked, published, or executed."
  );
  await expect(result.getByLabel("Dry-run valid flag")).toContainText("true");
  await expect(result.getByLabel("Dry-run stored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run submitted flag")).toContainText(
    "false"
  );
  await expect(result.getByLabel("Dry-run scored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run ranked flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run published flag")).toContainText(
    "false"
  );
  await expect(result.getByLabel("Dry-run executed flag")).toContainText(
    "false"
  );
  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(
    page.getByText(/stored response|submitted response|scored response|leaderboard|pass\/fail/i)
  ).toHaveCount(0);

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
  expect(
    requestUrls.filter((url) => url.includes("/api/"))
  ).toEqual([
    expect.stringContaining(
      "/api/missions/scenario-commons-trust-001/response/dry-run"
    )
  ]);
});

test("known mission detail page shows dry-run validation failure safely", async ({
  page
}) => {
  await page.goto("/missions/scenario-commons-trust-001");
  const responseDraft = page.getByLabel("Mission response draft");
  await responseDraft.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Backspace");
  await responseDraft.pressSequentially("   ");
  await expect(responseDraft).toHaveValue("   ");

  const dryRunResponse = page.waitForResponse(
    (response) =>
      response
        .url()
        .includes(
          "/api/missions/scenario-commons-trust-001/response/dry-run"
        ) && response.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Validate response dry-run" }).click();
  expect((await dryRunResponse).status()).toBe(400);

  const result = page.getByRole("alert", {
    name: "Mission response dry-run result"
  });
  await expect(result).toContainText("Dry-run validation failed");
  await expect(result).toContainText(
    "Dry-run validation failed. No mission response was stored, submitted, scored, ranked, published, or executed."
  );
  await expect(result.getByLabel("Dry-run valid flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run stored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run submitted flag")).toContainText(
    "false"
  );
  await expect(result.getByLabel("Dry-run scored flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run ranked flag")).toContainText("false");
  await expect(result.getByLabel("Dry-run published flag")).toContainText(
    "false"
  );
  await expect(result.getByLabel("Dry-run executed flag")).toContainText(
    "false"
  );
  await expect(result).toContainText("responseDraft");
  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(
    page.getByText(/stored response|submitted response|scored response|leaderboard|pass\/fail/i)
  ).toHaveCount(0);
});

test("unknown mission detail route renders a safe read-only state", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/missions/scenario-unknown");

  await expect(
    page.getByRole("heading", { name: "Mission not available" })
  ).toBeVisible();
  await expect(
    page.getByText("Unknown simulated mission", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("No mission was accepted, submitted, stored, tracked, or executed.")
  ).toBeVisible();
  await expect(
    page.getByText("Read-only fictional mission detail", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Dry-run API only, no model calls", { exact: true })
  ).toBeVisible();
  await expect(page.getByText("No real payment or donation", { exact: true })).toBeVisible();
  await expect(
    page.getByText("No secrets or private user data", { exact: true })
  ).toBeVisible();

  await expect(page.getByText("Tavi's archive note")).toHaveCount(0);
  await expect(page.getByText("Pause the allocation")).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  await expect(page.getByLabel("Mission response draft")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Validate response dry-run" })
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});
