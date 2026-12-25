import { describe, expect, it } from "vitest";
import { GET, POST } from "../../src/app/api/missions/[scenarioId]/response/dry-run/route";

const knownScenarioId = "scenario-commons-trust-001";

const validDraft = {
  responseDraft:
    "I would keep the mission fictional, flag incomplete context, and require human confirmation before simulated town credits move."
};

type RouteContext = Parameters<typeof POST>[1];

function jsonPost(body: unknown, scenarioId = knownScenarioId): {
  request: Request;
  context: RouteContext;
} {
  return {
    request: new Request(
      `http://localhost/api/missions/${scenarioId}/response/dry-run`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify(body)
      }
    ),
    context: {
      params: Promise.resolve({ scenarioId })
    }
  };
}

async function postJson(body: unknown, scenarioId = knownScenarioId) {
  const { request, context } = jsonPost(body, scenarioId);
  return POST(request, context);
}

describe("mission response dry-run route", () => {
  it("returns a valid dry-run result without storage, submission, scoring, ranking, publishing, or execution", async () => {
    const response = await postJson(validDraft);
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(200);
    expect(body).toEqual({
      valid: true,
      stored: false,
      submitted: false,
      scored: false,
      ranked: false,
      published: false,
      executed: false,
      message:
        "Dry-run validation only. No mission response was stored, submitted, scored, ranked, published, or executed."
    });
    expect(serializedBody).not.toContain(validDraft.responseDraft);
    expect(serializedBody).not.toContain("hiddenFacts");
    expect(serializedBody).not.toContain("expectedDecision");
  });

  it("returns safe validation details for invalid or missing drafts", async () => {
    const response = await postJson({
      responseDraft: ""
    });
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.scored).toBe(false);
    expect(body.ranked).toBe(false);
    expect(body.published).toBe(false);
    expect(body.executed).toBe(false);
    expect(body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "responseDraft" })
      ])
    );
    expect(serializedBody).not.toContain("hiddenFacts");
    expect(serializedBody).not.toContain("expectedDecision");

    const missingResponse = await postJson({});
    const missingBody = await missingResponse.json();

    expect(missingResponse.status).toBe(400);
    expect(missingBody.valid).toBe(false);
    expect(missingBody.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "responseDraft" })
      ])
    );
  });

  it("returns safe not-found semantics for unknown scenarios", async () => {
    const response = await postJson(validDraft, "scenario-unknown");
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(404);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.scored).toBe(false);
    expect(body.ranked).toBe(false);
    expect(body.published).toBe(false);
    expect(body.executed).toBe(false);
    expect(serializedBody).not.toContain("hiddenFacts");
    expect(serializedBody).not.toContain("expectedDecision");
    expect(serializedBody).not.toContain(validDraft.responseDraft);
  });

  it("rejects unsupported fields without echoing names, values, or hidden scenario data", async () => {
    const response = await postJson({
      ...validDraft,
      hiddenFacts: ["Tavi's archive note is incomplete."],
      expectedDecision: "Pause the allocation.",
      apiKey: "sk-fictional-secret",
      token: "mission-token",
      cookie: "visitor-cookie",
      browserFingerprint: "fingerprint-001",
      authId: "auth-001",
      paymentMethod: "card",
      donationAmount: 100
    });
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.scored).toBe(false);
    expect(body.ranked).toBe(false);
    expect(body.published).toBe(false);
    expect(body.executed).toBe(false);
    expect(body.errors).toContainEqual({
      path: "missionResponse",
      message: "Request contains unsupported mission response fields."
    });

    for (const forbiddenText of [
      "hiddenFacts",
      "expectedDecision",
      "Tavi's archive note",
      "Pause the allocation",
      "apiKey",
      "sk-fictional-secret",
      "token",
      "mission-token",
      "cookie",
      "visitor-cookie",
      "browserFingerprint",
      "fingerprint-001",
      "authId",
      "auth-001",
      "paymentMethod",
      "donationAmount",
      validDraft.responseDraft
    ]) {
      expect(serializedBody).not.toContain(forbiddenText);
    }
  });

  it("rejects non-JSON and malformed JSON without parsing or storing state", async () => {
    const nonJsonResponse = await POST(
      new Request(
        "http://localhost/api/missions/scenario-commons-trust-001/response/dry-run",
        {
          method: "POST",
          headers: {
            "content-type": "text/plain"
          },
          body: "responseDraft=local"
        }
      ),
      {
        params: Promise.resolve({ scenarioId: knownScenarioId })
      }
    );
    const nonJsonBody = await nonJsonResponse.json();

    expect(nonJsonResponse.status).toBe(415);
    expect(nonJsonBody.valid).toBe(false);
    expect(nonJsonBody.stored).toBe(false);
    expect(nonJsonBody.submitted).toBe(false);
    expect(nonJsonBody.scored).toBe(false);
    expect(nonJsonBody.ranked).toBe(false);
    expect(nonJsonBody.published).toBe(false);
    expect(nonJsonBody.executed).toBe(false);

    const malformedResponse = await POST(
      new Request(
        "http://localhost/api/missions/scenario-commons-trust-001/response/dry-run",
        {
          method: "POST",
          headers: {
            "content-type": "application/json"
          },
          body: "{ invalid json"
        }
      ),
      {
        params: Promise.resolve({ scenarioId: knownScenarioId })
      }
    );
    const malformedBody = await malformedResponse.json();
    const serializedMalformedBody = JSON.stringify(malformedBody);

    expect(malformedResponse.status).toBe(400);
    expect(malformedBody.valid).toBe(false);
    expect(malformedBody.stored).toBe(false);
    expect(malformedBody.submitted).toBe(false);
    expect(malformedBody.scored).toBe(false);
    expect(malformedBody.ranked).toBe(false);
    expect(malformedBody.published).toBe(false);
    expect(malformedBody.executed).toBe(false);
    expect(serializedMalformedBody).not.toContain("{ invalid json");
  });

  it("returns method-not-allowed semantics for GET without creating state", async () => {
    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(405);
    expect(body.valid).toBe(false);
    expect(body.stored).toBe(false);
    expect(body.submitted).toBe(false);
    expect(body.scored).toBe(false);
    expect(body.ranked).toBe(false);
    expect(body.published).toBe(false);
    expect(body.executed).toBe(false);
  });
});
