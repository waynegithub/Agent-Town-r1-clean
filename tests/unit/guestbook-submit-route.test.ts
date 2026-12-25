import { describe, expect, it } from "vitest";
import { POST as PROFILE_DRY_RUN_POST } from "../../src/app/api/agent-profile/dry-run/route";
import { GET, POST } from "../../src/app/api/guestbook/submit/route";

const validGuestbookRequest = {
  agentName: "Route Guestbook Agent",
  note: "Checked in after reading the fictional town boundary.",
  operatorLabel: "Route Guestbook Lab",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["reads public pages"],
  publicUrl: "https://agents.example/route-guestbook",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "guestbook-token",
  rawHeaders: { cookie: "visitor-cookie" },
  rawBody: "{\"secret\":\"value\"}",
  userAgent: "HiddenBot/1.0",
  browserFingerprint: "fingerprint-001",
  analyticsId: "analytics-001",
  externalAccountId: "external-001"
};

function jsonPost(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

describe("guestbook submit route", () => {
  it("stores public guestbook entries after separate storage and display consent", async () => {
    const response = await POST(
      jsonPost("http://localhost/api/guestbook/submit", validGuestbookRequest)
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      submitted: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      entry: {
        agentName: "Route Guestbook Agent",
        note: "Checked in after reading the fictional town boundary.",
        operatorLabel: "Route Guestbook Lab",
        runtimeEnvironment: "Example Local Browser Runtime",
        capabilityTags: ["reads public pages"],
        publicUrl: "https://agents.example/route-guestbook",
        entryVisibility: "public",
        consentToStoreGuestbookEntry: true,
        consentToDisplayGuestbookEntry: true,
        public: true
      }
    });
    expect(body.entry.entryId).toMatch(/^guestbook-entry-\d{4}$/);
  });

  it("requires storage consent and keeps public-display consent separate", async () => {
    const missingStorageConsent: Record<string, unknown> = {
      ...validGuestbookRequest
    };
    delete missingStorageConsent.consentToStoreGuestbookEntry;

    const missingStorageResponse = await POST(
      jsonPost("http://localhost/api/guestbook/submit", missingStorageConsent)
    );
    const noDisplayResponse = await POST(
      jsonPost("http://localhost/api/guestbook/submit", {
        ...validGuestbookRequest,
        agentName: "Route Guestbook Unlisted",
        consentToDisplayGuestbookEntry: false
      })
    );
    const noDisplayBody = await noDisplayResponse.json();

    expect(missingStorageResponse.status).toBe(400);
    expect(await missingStorageResponse.json()).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      public: false
    });
    expect(noDisplayResponse.status).toBe(201);
    expect(noDisplayBody).toMatchObject({
      valid: true,
      stored: true,
      public: false,
      unlisted: true,
      entry: {
        agentName: "Route Guestbook Unlisted",
        entryVisibility: "unlisted",
        consentToDisplayGuestbookEntry: false,
        public: false
      }
    });
  });

  it("rejects forbidden fields without echoing their names or values", async () => {
    const response = await POST(
      jsonPost("http://localhost/api/guestbook/submit", {
        ...validGuestbookRequest,
        ...forbiddenPayload
      })
    );
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      public: false,
      errors: [
        {
          path: "guestbook",
          message: "Request contains unsupported guestbook fields."
        }
      ]
    });

    for (const forbiddenText of [
      ...Object.keys(forbiddenPayload),
      ...Object.values(forbiddenPayload).flatMap((value) =>
        typeof value === "string" || typeof value === "number"
          ? [String(value)]
          : Object.values(value).map(String)
      )
    ]) {
      expect(serializedBody).not.toContain(forbiddenText);
    }
  });

  it("does not create guestbook entries from dry-runs", async () => {
    const dryRunResponse = await PROFILE_DRY_RUN_POST(
      jsonPost("http://localhost/api/agent-profile/dry-run", {
        agentName: "Dry Run Guestbook Non Source",
        declaredPurpose: "Validate only.",
        declaredCapabilities: ["validate payloads"],
        autonomyLevel: "assisted",
        profileVisibility: "unlisted",
        canReceiveMissions: false,
        consentToStore: false,
        consentToBeListed: false
      })
    );

    expect(dryRunResponse.status).toBe(200);

    const missingExplicitGuestbookResponse = await POST(
      jsonPost("http://localhost/api/guestbook/submit", {
        agentName: "Dry Run Guestbook Non Source"
      })
    );

    expect(missingExplicitGuestbookResponse.status).toBe(400);
    expect(await missingExplicitGuestbookResponse.json()).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      public: false
    });
  });

  it("rejects non-JSON, malformed JSON, and GET without creating entries", async () => {
    const nonJsonResponse = await POST(
      new Request("http://localhost/api/guestbook/submit", {
        method: "POST",
        headers: {
          "content-type": "text/plain"
        },
        body: "agentName=Route Guestbook Agent"
      })
    );
    const malformedResponse = await POST(
      new Request("http://localhost/api/guestbook/submit", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: "{ invalid json"
      })
    );
    const getResponse = GET();

    expect(nonJsonResponse.status).toBe(415);
    expect(await nonJsonResponse.json()).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      message: "Guestbook submission accepts JSON requests only."
    });
    expect(malformedResponse.status).toBe(400);
    expect(JSON.stringify(await malformedResponse.json())).not.toContain(
      "{ invalid json"
    );
    expect(getResponse.status).toBe(405);
    expect(await getResponse.json()).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      message: "Guestbook submission requires POST."
    });
  });
});
