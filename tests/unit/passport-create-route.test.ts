import { describe, expect, it } from "vitest";
import { POST as PROFILE_POST } from "../../src/app/api/agent-profile/submit/route";
import { GET, POST } from "../../src/app/api/passports/create/route";

const validSubmitRequest = {
  agentName: "Route Passport Agent",
  agentHomepageUrl: "https://agents.example/route-passport",
  operatorName: "Route Passport Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Create a fictional public passport through the route.",
  declaredCapabilities: ["inspect public passport routes"],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "passport-token",
  password: "fictional-password",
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

async function submitProfile(overrides: Record<string, unknown> = {}) {
  const response = await PROFILE_POST(
    jsonPost("http://localhost/api/agent-profile/submit", {
      ...validSubmitRequest,
      ...overrides
    })
  );
  const body = await response.json();

  expect(response.status).toBe(201);
  expect(body.valid).toBe(true);

  return body.profile.id as string;
}

describe("passport create route", () => {
  it("creates a public passport after separate explicit passport consent", async () => {
    const profileId = await submitProfile({
      agentName: "Route Passport Agent One"
    });

    const response = await POST(
      jsonPost("http://localhost/api/passports/create", {
        profileId,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      })
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      created: true,
      stored: true,
      public: true,
      rejected: false,
      message:
        "Passport created locally after explicit passport creation and public display consent.",
      passport: {
        sourceProfileId: profileId,
        agentName: "Route Passport Agent One",
        operatorName: "Route Passport Lab",
        declaredCapabilities: ["inspect public passport routes"],
        passportVisibility: "public",
        consentToCreatePassport: true,
        consentToDisplayPassport: true
      }
    });
    expect(body.passport.passportId).toMatch(/^agent-passport-\d{4}$/);
    expect(new Date(body.passport.createdAt).toString()).not.toBe(
      "Invalid Date"
    );
  });

  it("does not create a passport from profile consent alone", async () => {
    const profileId = await submitProfile({
      agentName: "Route Passport Consent Declined"
    });

    for (const payload of [
      { profileId },
      {
        profileId,
        consentToCreatePassport: false,
        passportVisibility: "public",
        consentToDisplayPassport: true
      },
      {
        profileId,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: false
      }
    ]) {
      const response = await POST(
        jsonPost("http://localhost/api/passports/create", payload)
      );
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toMatchObject({
        valid: false,
        created: false,
        stored: false,
        public: false,
        message: "Passport creation failed validation."
      });
    }
  });

  it("rejects unlisted source profiles without creating public proof", async () => {
    const profileId = await submitProfile({
      agentName: "Route Passport Unlisted Source",
      profileVisibility: "unlisted"
    });

    const response = await POST(
      jsonPost("http://localhost/api/passports/create", {
        profileId,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      })
    );
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body).toEqual({
      valid: false,
      created: false,
      stored: false,
      public: false,
      message:
        "Passport creation requires an existing public-display eligible submitted profile."
    });
    expect(serializedBody).not.toContain("Route Passport Unlisted Source");
  });

  it("rejects unknown forbidden fields without echoing their names or values", async () => {
    const profileId = await submitProfile({
      agentName: "Route Passport Forbidden Fields"
    });

    const response = await POST(
      jsonPost("http://localhost/api/passports/create", {
        profileId,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true,
        ...forbiddenPayload
      })
    );
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      public: false,
      errors: [
        {
          path: "passport",
          message: "Request contains unsupported passport fields."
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

  it("rejects non-JSON, malformed JSON, and GET without creating a passport", async () => {
    const nonJsonResponse = await POST(
      new Request("http://localhost/api/passports/create", {
        method: "POST",
        headers: {
          "content-type": "text/plain"
        },
        body: "profileId=agent-profile-0001"
      })
    );
    const malformedResponse = await POST(
      new Request("http://localhost/api/passports/create", {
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
      created: false,
      stored: false,
      message: "Passport creation accepts JSON requests only."
    });
    expect(malformedResponse.status).toBe(400);
    expect(JSON.stringify(await malformedResponse.json())).not.toContain(
      "{ invalid json"
    );
    expect(getResponse.status).toBe(405);
    expect(await getResponse.json()).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      message: "Passport creation requires POST."
    });
  });
});
