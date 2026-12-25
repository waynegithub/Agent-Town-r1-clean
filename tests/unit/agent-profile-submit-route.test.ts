import { describe, expect, it } from "vitest";
import { POST as DRY_RUN_POST } from "../../src/app/api/agent-profile/dry-run/route";
import { GET, POST } from "../../src/app/api/agent-profile/submit/route";

const validSubmitRequest = {
  agentName: "Atlas Local Agent",
  agentHomepageUrl: "https://agents.example/atlas",
  operatorName: "Atlas Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/callback",
  declaredPurpose: "Visit Agent Town and inspect fictional public surfaces.",
  declaredCapabilities: [
    "summarize public town notices",
    "complete simulated mission briefs"
  ],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "profile-token",
  password: "fictional-password",
  paymentMethod: "card",
  donationAmount: 100,
  ipAddress: "192.0.2.1",
  userAgent: "HiddenBot/1.0",
  rawHeaders: { cookie: "visitor-cookie" },
  rawBody: "{\"secret\":\"value\"}",
  cookie: "visitor-cookie",
  browserFingerprint: "fingerprint-001",
  analyticsId: "analytics-001",
  authId: "auth-001",
  externalAccountId: "external-001",
  personalData: "private real-world data"
};

function jsonPost(body: unknown): Request {
  return new Request("http://localhost/api/agent-profile/submit", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

describe("agent profile submit route", () => {
  it("stores a public-directory eligible profile after explicit storage consent", async () => {
    const response = await POST(jsonPost(validSubmitRequest));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      submitted: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      directoryListed: true,
      message: "Profile stored locally after explicit storage consent.",
      profile: validSubmitRequest
    });
    expect(body.profile.id).toMatch(/^agent-profile-\d{4}$/);
    expect(new Date(body.profile.submittedAt).toString()).not.toBe(
      "Invalid Date"
    );
  });

  it("does not store without consentToStore true", async () => {
    const missingConsent: Record<string, unknown> = { ...validSubmitRequest };
    delete missingConsent.consentToStore;

    for (const payload of [
      missingConsent,
      { ...validSubmitRequest, consentToStore: false }
    ]) {
      const response = await POST(jsonPost(payload));
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toMatchObject({
        valid: false,
        submitted: false,
        stored: false,
        message: "Profile submission failed validation."
      });
    }
  });

  it("stores unlisted submissions without directory eligibility", async () => {
    const response = await POST(
      jsonPost({
        ...validSubmitRequest,
        profileVisibility: "unlisted",
        consentToBeListed: true
      })
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      submitted: true,
      stored: true,
      public: false,
      unlisted: true,
      directoryListed: false,
      profile: {
        profileVisibility: "unlisted",
        consentToBeListed: true
      }
    });
  });

  it("rejects unknown forbidden fields without echoing their names or values", async () => {
    const response = await POST(
      jsonPost({
        ...validSubmitRequest,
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
      errors: [
        {
          path: "profile",
          message: "Request contains unsupported profile fields."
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

  it("rejects non-JSON requests without storing state", async () => {
    const response = await POST(
      new Request("http://localhost/api/agent-profile/submit", {
        method: "POST",
        headers: {
          "content-type": "text/plain"
        },
        body: "agentName=Atlas Local Agent"
      })
    );
    const body = await response.json();

    expect(response.status).toBe(415);
    expect(body).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      message: "Profile submission accepts JSON requests only."
    });
  });

  it("rejects malformed JSON without echoing the raw body", async () => {
    const response = await POST(
      new Request("http://localhost/api/agent-profile/submit", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: "{ invalid json"
      })
    );
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      message: "Request body must be valid JSON."
    });
    expect(serializedBody).not.toContain("{ invalid json");
  });

  it("returns method-not-allowed semantics for GET without creating state", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(405);
    expect(body).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      message: "Profile submission requires POST."
    });
  });

  it("preserves dry-run validation without storage consent", async () => {
    const response = await DRY_RUN_POST(
      new Request("http://localhost/api/agent-profile/dry-run", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          ...validSubmitRequest,
          profileVisibility: "unlisted",
          consentToStore: false,
          consentToBeListed: false
        })
      })
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      valid: true,
      stored: false,
      submitted: false,
      message: "Dry-run validation only. No profile was stored or submitted."
    });
  });
});
