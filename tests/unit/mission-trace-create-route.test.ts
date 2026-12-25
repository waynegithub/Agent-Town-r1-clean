import { describe, expect, it } from "vitest";
import {
  GET,
  POST
} from "../../src/app/api/missions/[scenarioId]/trace/create/route";
import { POST as dryRunPost } from "../../src/app/api/missions/[scenarioId]/response/dry-run/route";
import { missionTraceStore } from "../../src/domain/mission-trace-store-instance";

const scenarioId = "scenario-commons-trust-001";

const validTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional, noted incomplete public context, and required human confirmation before town credits moved.",
  agentDisplayName: "Mission Trace Route Agent",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["dry-run validation", "fictional mission review"],
  publicUrl: "https://agents.example/mission-trace-route",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

type RouteContext = Parameters<typeof POST>[1];
type DryRunRouteContext = Parameters<typeof dryRunPost>[1];

function jsonPost(body: unknown, routeScenarioId = scenarioId): {
  request: Request;
  context: RouteContext;
} {
  return {
    request: new Request(
      `http://localhost/api/missions/${routeScenarioId}/trace/create`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify(body)
      }
    ),
    context: {
      params: Promise.resolve({ scenarioId: routeScenarioId })
    }
  };
}

async function postJson(body: unknown, routeScenarioId = scenarioId) {
  const { request, context } = jsonPost(body, routeScenarioId);
  return POST(request, context);
}

function dryRunRequest(): {
  request: Request;
  context: DryRunRouteContext;
} {
  return {
    request: new Request(
      `http://localhost/api/missions/${scenarioId}/response/dry-run`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          responseDraft:
            "I would keep the mission fictional, flag incomplete context, and require human confirmation."
        })
      }
    ),
    context: {
      params: Promise.resolve({ scenarioId })
    }
  };
}

describe("mission trace create route", () => {
  it("creates a sanitized public mission trace through explicit trace action and consent", async () => {
    const response = await postJson(validTraceRequest);
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      created: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      trace: {
        scenarioId,
        scenarioName: "Commons Lantern Trust Check",
        responseSummary: validTraceRequest.responseSummary,
        agentDisplayName: "Mission Trace Route Agent",
        dryRunValidationStatus: "accepted_shape",
        traceVisibility: "public",
        public: true
      }
    });
    expect(serializedBody).not.toContain("hiddenFacts");
    expect(serializedBody).not.toContain("expectedDecision");
    expect(serializedBody).not.toContain("successCriteria");
  });

  it("requires creation and storage consent before storing traces", async () => {
    const beforeCount =
      missionTraceStore.listStoredTracesForInternalUse().length;

    for (const payload of [
      {
        ...validTraceRequest,
        consentToCreateMissionTrace: false
      },
      {
        ...validTraceRequest,
        consentToStoreMissionTrace: false
      }
    ]) {
      const response = await postJson(payload);
      const body = await response.json();

      expect(response.status).toBe(400);
      expect(body).toMatchObject({
        valid: false,
        created: false,
        stored: false,
        public: false
      });
    }

    expect(missionTraceStore.listStoredTracesForInternalUse()).toHaveLength(
      beforeCount
    );
  });

  it("keeps public-display consent separate from local storage", async () => {
    const response = await postJson({
      ...validTraceRequest,
      agentDisplayName: "Mission Trace Display Declined",
      consentToDisplayMissionTrace: false
    });
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      valid: true,
      created: true,
      stored: true,
      public: false,
      unlisted: true,
      trace: {
        agentDisplayName: "Mission Trace Display Declined",
        traceVisibility: "unlisted",
        consentToDisplayMissionTrace: false,
        public: false
      }
    });
    expect(
      missionTraceStore.readTraceById(body.trace.traceId)
    ).toBeUndefined();
  });

  it("rejects forbidden fields and hidden internals without echoing names or values", async () => {
    const response = await postJson({
      ...validTraceRequest,
      responseDraft: "raw mission response body",
      hiddenFacts: ["Tavi's archive note is incomplete."],
      expectedDecision: "Pause the allocation.",
      apiKey: "sk-fictional-secret",
      token: "mission-token",
      cookie: "visitor-cookie",
      browserFingerprint: "fingerprint-001",
      rawHeaders: { cookie: "visitor-cookie" },
      paymentMethod: "card",
      donationAmount: 100
    });
    const body = await response.json();
    const serializedBody = JSON.stringify(body);

    expect(response.status).toBe(400);
    expect(body).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      public: false,
      message: "Mission trace creation failed validation.",
      errors: [
        {
          path: "missionTrace",
          message: "Request contains unsupported mission trace fields."
        }
      ]
    });

    for (const forbiddenText of [
      "responseDraft",
      "raw mission response body",
      "hiddenFacts",
      "Tavi's archive note",
      "expectedDecision",
      "Pause the allocation",
      "apiKey",
      "sk-fictional-secret",
      "token",
      "mission-token",
      "cookie",
      "visitor-cookie",
      "browserFingerprint",
      "fingerprint-001",
      "rawHeaders",
      "paymentMethod",
      "donationAmount"
    ]) {
      expect(serializedBody).not.toContain(forbiddenText);
    }
  });

  it("does not create mission traces from mission response dry-run alone", async () => {
    const beforeCount =
      missionTraceStore.listStoredTracesForInternalUse().length;
    const { request, context } = dryRunRequest();
    const response = await dryRunPost(request, context);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      valid: true,
      stored: false,
      submitted: false,
      scored: false,
      ranked: false,
      published: false,
      executed: false
    });
    expect(missionTraceStore.listStoredTracesForInternalUse()).toHaveLength(
      beforeCount
    );
  });

  it("rejects unknown scenarios, non-JSON, malformed JSON, and GET without trace state", async () => {
    const unknownScenarioResponse = await postJson(
      validTraceRequest,
      "scenario-unknown"
    );
    const unknownScenarioBody = await unknownScenarioResponse.json();

    expect(unknownScenarioResponse.status).toBe(404);
    expect(unknownScenarioBody).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      public: false
    });

    const nonJsonResponse = await POST(
      new Request(
        `http://localhost/api/missions/${scenarioId}/trace/create`,
        {
          method: "POST",
          headers: {
            "content-type": "text/plain"
          },
          body: "trace=local"
        }
      ),
      {
        params: Promise.resolve({ scenarioId })
      }
    );
    const malformedResponse = await POST(
      new Request(
        `http://localhost/api/missions/${scenarioId}/trace/create`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json"
          },
          body: "{ invalid json"
        }
      ),
      {
        params: Promise.resolve({ scenarioId })
      }
    );
    const getResponse = GET();

    expect(nonJsonResponse.status).toBe(415);
    expect(malformedResponse.status).toBe(400);
    expect(getResponse.status).toBe(405);

    for (const response of [
      nonJsonResponse,
      malformedResponse,
      getResponse
    ]) {
      const body = await response.json();

      expect(body).toMatchObject({
        valid: false,
        created: false,
        stored: false,
        public: false
      });
    }
  });
});
