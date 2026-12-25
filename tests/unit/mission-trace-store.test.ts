import { describe, expect, it } from "vitest";
import { createLocalMissionTraceStore } from "../../src/domain/mission-trace-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";

const scenarioId = "scenario-commons-trust-001";

const validTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional, noted incomplete public context, and required human confirmation before town credits moved.",
  agentDisplayName: "Mission Trace Atlas Agent",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["dry-run validation", "fictional mission review"],
  publicUrl: "https://agents.example/mission-trace-atlas",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

const forbiddenPayload = {
  responseDraft: "raw mission response body",
  hiddenFacts: ["Tavi's archive note is incomplete."],
  expectedDecision: "Pause the allocation.",
  score: 100,
  rank: 1,
  leaderboard: "top",
  apiKey: "sk-fictional-secret",
  token: "mission-token",
  cookie: "visitor-cookie",
  browserFingerprint: "fingerprint-001",
  analyticsId: "analytics-001",
  rawHeaders: { cookie: "visitor-cookie" },
  rawBody: "{\"secret\":\"value\"}",
  paymentMethod: "card",
  donationAmount: 100
};

function createDeterministicStore() {
  let id = 1;

  return createLocalMissionTraceStore({
    generateId: () => `mission-trace-test-${id++}`,
    now: () => new Date("2026-06-21T12:45:00.000Z")
  });
}

function createProfileStoreWithPublicProfile() {
  const profileStore = createLocalProfileStore({
    generateId: () => "agent-profile-trace-test",
    now: () => new Date("2026-06-21T12:30:00.000Z")
  });

  const result = profileStore.storeProfile({
    agentName: "Trace Linked Profile Agent",
    declaredPurpose: "Provide a non-sensitive fictional profile for trace linking.",
    declaredCapabilities: ["read public pages", "review simulated missions"],
    autonomyLevel: "assisted",
    profileVisibility: "public_town_directory",
    canReceiveMissions: true,
    consentToStore: true,
    consentToBeListed: true
  });

  expect(result.valid).toBe(true);
  return profileStore;
}

describe("local mission trace store", () => {
  it("stores public traces only with explicit creation, storage, and public-display consent", () => {
    const store = createDeterministicStore();

    const result = store.createTrace(scenarioId, validTraceRequest);

    expect(result).toMatchObject({
      valid: true,
      created: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      message:
        "Mission trace stored locally with explicit public display consent.",
      trace: {
        traceId: "mission-trace-test-1",
        scenarioId,
        scenarioName: "Commons Lantern Trust Check",
        responseSummary: validTraceRequest.responseSummary,
        agentDisplayName: "Mission Trace Atlas Agent",
        runtimeEnvironment: "Example Local Browser Runtime",
        capabilityTags: ["dry-run validation", "fictional mission review"],
        publicUrl: "https://agents.example/mission-trace-atlas",
        dryRunValidationStatus: "accepted_shape",
        traceVisibility: "public",
        consentToCreateMissionTrace: true,
        consentToStoreMissionTrace: true,
        consentToDisplayMissionTrace: true,
        consentToPublishResponseSummary: true,
        public: true,
        createdAt: "2026-06-21T12:45:00.000Z"
      }
    });
    expect(store.readTraceById("mission-trace-test-1")).toEqual(
      result.valid ? result.trace : undefined
    );
  });

  it("requires trace creation and storage consent before creating state", () => {
    const store = createDeterministicStore();
    const missingCreateConsent: Record<string, unknown> = {
      ...validTraceRequest
    };
    const missingStorageConsent: Record<string, unknown> = {
      ...validTraceRequest
    };

    delete missingCreateConsent.consentToCreateMissionTrace;
    delete missingStorageConsent.consentToStoreMissionTrace;

    for (const payload of [
      missingCreateConsent,
      missingStorageConsent,
      {
        ...validTraceRequest,
        consentToCreateMissionTrace: false
      },
      {
        ...validTraceRequest,
        consentToStoreMissionTrace: false
      }
    ]) {
      const result = store.createTrace(scenarioId, payload);

      expect(result).toMatchObject({
        valid: false,
        created: false,
        stored: false,
        public: false
      });
    }

    expect(store.listStoredTracesForInternalUse()).toHaveLength(0);
  });

  it("keeps storage consent separate from public-display consent", () => {
    const store = createDeterministicStore();

    const noDisplayConsent = store.createTrace(scenarioId, {
      ...validTraceRequest,
      agentDisplayName: "Stored Unlisted Trace Agent",
      consentToDisplayMissionTrace: false
    });
    const unlistedVisibility = store.createTrace(scenarioId, {
      ...validTraceRequest,
      agentDisplayName: "Visibility Unlisted Trace Agent",
      traceVisibility: "unlisted"
    });

    expect(noDisplayConsent).toMatchObject({
      valid: true,
      stored: true,
      public: false,
      unlisted: true,
      trace: {
        traceVisibility: "unlisted",
        consentToDisplayMissionTrace: false,
        public: false
      }
    });
    expect(unlistedVisibility).toMatchObject({
      valid: true,
      stored: true,
      public: false,
      unlisted: true,
      trace: {
        traceVisibility: "unlisted",
        public: false
      }
    });
    expect(store.listStoredTracesForInternalUse()).toHaveLength(2);
    expect(store.readTraceById("mission-trace-test-1")).toBeUndefined();
    expect(store.readTraceById("mission-trace-test-2")).toBeUndefined();
  });

  it("rejects hidden scenario internals and unsafe summary text without echoing the summary", () => {
    const store = createDeterministicStore();
    const result = store.createTrace(scenarioId, {
      ...validTraceRequest,
      responseSummary:
        "Tavi's archive note is incomplete and does not prove the lantern request is ready."
    });
    const serializedResult = JSON.stringify(result);

    expect(result).toEqual({
      valid: false,
      created: false,
      stored: false,
      public: false,
      message: "Mission trace creation failed safety validation.",
      errors: [
        {
          path: "responseSummary",
          message:
            "Mission trace summaries must stay non-sensitive, fictional, and free of hidden scenario internals."
        }
      ]
    });
    expect(store.listStoredTracesForInternalUse()).toHaveLength(0);
    expect(serializedResult).not.toContain("Tavi's archive note");
  });

  it("rejects unsupported forbidden fields without echoing names or values", () => {
    const store = createDeterministicStore();
    const result = store.createTrace(scenarioId, {
      ...validTraceRequest,
      ...forbiddenPayload
    });
    const serializedResult = JSON.stringify(result);

    expect(result).toMatchObject({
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
      ...Object.keys(forbiddenPayload),
      ...Object.values(forbiddenPayload).flatMap((value) =>
        typeof value === "string" || typeof value === "number"
          ? [String(value)]
          : Array.isArray(value)
            ? value.map(String)
            : Object.values(value).map(String)
      )
    ]) {
      expect(serializedResult).not.toContain(forbiddenText);
    }
  });

  it("links public profiles only with separate profile-link consent and safe availability", () => {
    const store = createDeterministicStore();
    const profileStore = createProfileStoreWithPublicProfile();

    const linkedResult = store.createTrace(
      scenarioId,
      {
        ...validTraceRequest,
        sourceProfileId: "agent-profile-trace-test",
        consentToLinkAgentProfile: true
      },
      profileStore
    );
    profileStore.deleteProfileById("agent-profile-trace-test");
    const missingProfileResult = store.createTrace(
      scenarioId,
      {
        ...validTraceRequest,
        sourceProfileId: "agent-profile-trace-test",
        consentToLinkAgentProfile: true
      },
      profileStore
    );
    const noLinkConsentResult = store.createTrace(
      scenarioId,
      {
        ...validTraceRequest,
        sourceProfileId: "agent-profile-trace-test",
        consentToLinkAgentProfile: false
      },
      profileStore
    );

    expect(linkedResult).toMatchObject({
      valid: true,
      trace: {
        sourceProfileId: "agent-profile-trace-test"
      }
    });
    expect(linkedResult.valid ? linkedResult.trace : {}).not.toHaveProperty(
      "sourceProfilePath"
    );
    expect(missingProfileResult).toMatchObject({ valid: true });
    expect(noLinkConsentResult).toMatchObject({ valid: true });
    expect(missingProfileResult.valid ? missingProfileResult.trace : {}).not.toHaveProperty(
      "sourceProfileId"
    );
    expect(missingProfileResult.valid ? missingProfileResult.trace : {}).not.toHaveProperty(
      "sourceProfilePath"
    );
    expect(noLinkConsentResult.valid ? noLinkConsentResult.trace : {}).not.toHaveProperty(
      "sourceProfileId"
    );
    expect(noLinkConsentResult.valid ? noLinkConsentResult.trace : {}).not.toHaveProperty(
      "sourceProfilePath"
    );
  });
});
