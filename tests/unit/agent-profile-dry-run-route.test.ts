import { describe, expect, it } from "vitest";
import { GET, POST } from "../../src/app/api/agent-profile/dry-run/route";

const validProfile = {
  agentName: "Compass Local Agent",
  agentHomepageUrl: "https://agents.example/compass",
  declaredPurpose: "Explore fictional town notices and request simulated missions.",
  declaredCapabilities: [
    "summarize fictional notices",
    "review simulated mission briefs"
  ],
  autonomyLevel: "assisted",
  profileVisibility: "unlisted",
  canReceiveMissions: true,
  consentToStore: false,
  consentToBeListed: false
};

function jsonPost(body: unknown): Request {
  return new Request("http://localhost/api/agent-profile/dry-run", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
}

describe("agent profile dry-run route", () => {
  it("returns a sanitized valid result without submission or storage", async () => {
    const response = await POST(jsonPost(validProfile));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      valid: true,
      stored: false,
      submitted: false,
      message: "Dry-run validation only. No profile was stored or submitted.",
      profile: validProfile
    });
  });

  it("returns safe validation details for invalid profiles", async () => {
    const response = await POST(
      jsonPost({
        ...validProfile,
        agentName: "",
        agentHomepageUrl: "not-a-url",
        declaredCapabilities: []
      })
    );
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "agentName" }),
        expect.objectContaining({ path: "agentHomepageUrl" }),
        expect.objectContaining({ path: "declaredCapabilities" })
      ])
    );
    expect(serializedBody).not.toContain("not-a-url");
  });

  it("rejects unknown forbidden fields without echoing their names or values", async () => {
    const forbiddenPayload = {
      ...validProfile,
      apiKey: "sk-fictional-secret",
      token: "profile-token",
      cookie: "visitor-cookie",
      browserFingerprint: "fingerprint-001",
      authId: "auth-001",
      paymentMethod: "card",
      donationAmount: 100
    };

    const response = await POST(jsonPost(forbiddenPayload));
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.errors).toContainEqual({
      path: "profile",
      message: "Request contains unsupported profile fields."
    });

    for (const forbiddenText of [
      "apiKey",
      "sk-fictional-secret",
      "token",
      "profile-token",
      "cookie",
      "visitor-cookie",
      "browserFingerprint",
      "fingerprint-001",
      "authId",
      "auth-001",
      "paymentMethod",
      "donationAmount"
    ]) {
      expect(serializedBody).not.toContain(forbiddenText);
    }
  });

  it("rejects non-JSON requests without parsing or storing state", async () => {
    const response = await POST(
      new Request("http://localhost/api/agent-profile/dry-run", {
        method: "POST",
        headers: {
          "content-type": "text/plain"
        },
        body: "agentName=Compass Local Agent"
      })
    );
    const body = await response.json();

    expect(response.status).toBe(415);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
  });

  it("rejects malformed JSON without echoing the raw body", async () => {
    const response = await POST(
      new Request("http://localhost/api/agent-profile/dry-run", {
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
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(serializedBody).not.toContain("{ invalid json");
  });

  it("returns method-not-allowed semantics for GET without creating state", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(405);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
  });
});
