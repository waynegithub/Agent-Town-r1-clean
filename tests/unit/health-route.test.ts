import { describe, expect, it } from "vitest";
import {
  DELETE,
  GET,
  HEAD,
  PATCH,
  POST,
  PUT
} from "../../src/app/api/health/route";
import { publicGuestbookStore } from "../../src/domain/guestbook-store-instance";
import { missionTraceStore } from "../../src/domain/mission-trace-store-instance";
import { agentPassportStore } from "../../src/domain/passport-store-instance";
import { agentProfileStore } from "../../src/domain/profile-store-instance";

const expectedHealthStatus = {
  ok: true,
  service: "agent-town",
  mode: "local-first-mvp",
  stores: "in-memory",
  externalCalls: false,
  tracking: false
};

function artifactCounts() {
  return {
    profiles: agentProfileStore.listStoredProfilesForInternalUse().length,
    passports: agentPassportStore.listStoredPassportsForInternalUse().length,
    guestbookEntries:
      publicGuestbookStore.listStoredEntriesForInternalUse().length,
    missionTraces: missionTraceStore.listStoredTracesForInternalUse().length
  };
}

describe("health route", () => {
  it("returns the exact safe health status", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(expectedHealthStatus);
  });

  it("does not expose env values, request metadata, cookies, or host details", async () => {
    const previousSecret = process.env.AGENT_TOWN_HEALTH_TEST_SECRET;
    process.env.AGENT_TOWN_HEALTH_TEST_SECRET = "health-secret-sentinel";

    try {
      const response = GET(
        new Request("https://deployment.example/api/health", {
          headers: {
            cookie: "visitor-cookie-sentinel=1",
            "user-agent": "HealthCheckBot/1.0",
            "x-forwarded-for": "198.51.100.10",
            "x-analytics-id": "analytics-sentinel",
            "x-private-metadata": "private-metadata-sentinel"
          }
        })
      );
      const serializedBody = JSON.stringify(await response.json());

      expect(serializedBody).toBe(JSON.stringify(expectedHealthStatus));

      for (const forbiddenText of [
        "health-secret-sentinel",
        "deployment.example",
        "visitor-cookie-sentinel",
        "HealthCheckBot",
        "198.51.100.10",
        "analytics-sentinel",
        "private-metadata-sentinel"
      ]) {
        expect(serializedBody).not.toContain(forbiddenText);
      }
    } finally {
      if (previousSecret === undefined) {
        delete process.env.AGENT_TOWN_HEALTH_TEST_SECRET;
      } else {
        process.env.AGENT_TOWN_HEALTH_TEST_SECRET = previousSecret;
      }
    }
  });

  it("keeps HEAD safe and bodyless", async () => {
    const response = HEAD();

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });

  it("returns method-not-allowed semantics for mutating methods", async () => {
    for (const handler of [POST, PUT, PATCH, DELETE]) {
      const response = handler();
      const body = await response.json();

      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("GET, HEAD");
      expect(body).toEqual({
        ok: false,
        service: "agent-town",
        message: "Health check is read-only and requires GET or HEAD."
      });
    }
  });

  it("does not create or mutate product artifacts", async () => {
    const before = artifactCounts();

    await GET().json();
    await HEAD().text();

    for (const handler of [POST, PUT, PATCH, DELETE]) {
      await handler().json();
    }

    expect(artifactCounts()).toEqual(before);
  });
});
