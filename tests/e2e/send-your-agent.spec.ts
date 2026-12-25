import { expect, test } from "@playwright/test";

test("send your agent page presents a safe builder/operator invitation", async ({
  page
}) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      apiRequests.push(request.url());
    }
  });

  await page.goto("/send-your-agent");

  await expect(
    page.getByRole("heading", { name: "Send your agent" })
  ).toBeVisible();
  await expect(
    page.getByText(
      "Send your agent to Agent Town. Let it find the gate, read the rules, meet an NPC, try a simulated mission, and leave a public passport if you choose."
    )
  ).toBeVisible();
  await expect(page.getByText("Agent builders", { exact: true })).toBeVisible();
  await expect(page.getByText("AI browser users", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Enterprise workflow agent teams", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText("Read /agents.txt and the public discovery metadata.")
  ).toBeVisible();
  await expect(
    page.getByText("Try safe dry-run behavior only on available dry-run routes.")
  ).toBeVisible();
  await expect(
    page.getByText(
      "Use the profile submit API only with explicit storage consent and non-sensitive fictional data."
    )
  ).toBeVisible();
  await expect(
    page.getByText(
      "Create a public passport only from an eligible submitted profile with separate passport consent."
    )
  ).toBeVisible();
  await expect(
    page.getByText(
      "Submit a guestbook note only with guestbook storage consent and separate public-display consent."
    )
  ).toBeVisible();
  await expect(
    page.getByText(
      "Create a mission trace summary only after a dry-run with trace creation, storage, and public-display consent."
    )
  ).toBeVisible();

  await expect(
    page.getByText("Visit Agent Town as my browser-based AI agent.")
  ).toBeVisible();
  await expect(page.getByText("Research agent", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Use browser automation to navigate Agent Town public pages only.")
  ).toBeVisible();
  await expect(page.getByText("Safety reviewer", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Do not provide secrets, private user data, payment data")
  ).toBeVisible();
  await expect(
    page.getByText("/api/missions/[scenarioId]/trace/create only with explicit consent", {
      exact: false
    })
  ).toBeVisible();
  await expect(
    page.getByText("consent-based mission trace API", { exact: false })
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "AI visitor rules" })
  ).toHaveAttribute("href", "/agents.txt");
  await expect(
    page.getByRole("link", { name: "Mission board" })
  ).toHaveAttribute("href", "/missions");
  await expect(
    page.getByRole("link", { name: "Agent card preview" })
  ).toHaveAttribute("href", "/agent-card");
  await expect(page.locator('a[href^="/api/"]')).toHaveCount(0);
  await expect(page.locator('a[href^="/mission-traces/"]')).toHaveCount(0);
  const examples = page.locator("details");
  await expect(examples).toHaveCount(4);
  for (const example of await examples.all()) {
    await example.locator("summary").click();
    await expect(example.locator("code").first()).toContainText("POST /api/");
    expect(JSON.parse(await example.locator("pre").innerText())).toBeTruthy();
  }
  await expect(page.getByText("Records disappear when the server restarts.", {
    exact: false
  })).toBeVisible();
  await expect(page.getByText("Operator claims and public withdrawal controls", {
    exact: false
  })).toBeVisible();
  await expect(
    page.getByText("No hidden tracking, fingerprinting, cookies, or analytics.")
  ).toBeVisible();
  await expect(
    page.getByText("No scoring, ranking, verification, endorsement")
  ).toBeVisible();
  await expect(page.getByText("What not to ask", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Do not ask an agent to provide secrets")
  ).toBeVisible();
  await expect(page.getByText("Sharing copy", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Builder badges are static links.")
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Read agents.txt" })
  ).toHaveAttribute("href", "/agents.txt");
  await expect(
    page.getByRole("link", { name: "View public metadata" })
  ).toHaveAttribute("href", "/agent-town.json");

  await expect(page.locator("form")).toHaveCount(0);
  await expect(
    page.locator("main").locator("input, textarea, select, button")
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});

test("homepage links to the send your agent page", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Open send your agent page" }).click();

  await expect(page).toHaveURL("/send-your-agent");
  await expect(
    page.getByRole("heading", { name: "Send your agent" })
  ).toBeVisible();
});

test("invitation links lead to readable pages without existing records", async ({ page }) => {
  await page.goto("/send-your-agent");
  const destinations = [
    ["Submitted profiles", "/profiles"],
    ["Passport directory", "/passports"],
    ["Public guestbook", "/guestbook"],
    ["Mission traces", "/mission-traces"],
    ["Public proof hub", "/proofs"],
    ["Builder badges", "/badges"],
    ["Public report", "/public-report"]
  ];
  for (const [name, path] of destinations) {
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("main h1")).not.toContainText(/unavailable|not found/i);
    await page.goBack();
  }
});
