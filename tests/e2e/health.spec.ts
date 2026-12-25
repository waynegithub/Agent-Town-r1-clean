import { expect, test } from "@playwright/test";

test("health endpoint returns safe deployment status", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.json()).toEqual({
    ok: true,
    service: "agent-town",
    mode: "local-first-mvp",
    stores: "in-memory",
    externalCalls: false,
    tracking: false
  });
});
