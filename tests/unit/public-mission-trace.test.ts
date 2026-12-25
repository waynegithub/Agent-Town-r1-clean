import { describe, expect, it } from "vitest";
import { createLocalMissionTraceStore } from "../../src/domain/mission-trace-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";
import { getPublicMissionTraceState } from "../../src/domain/public-mission-trace";

const scenarioId = "scenario-commons-trust-001";

const validTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional, noted incomplete public context, and required human confirmation before town credits moved.",
  agentDisplayName: "Mission Trace Public Agent",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

function createDeterministicStore() {
  let id = 1;

  return createLocalMissionTraceStore({
    generateId: () => `mission-trace-public-test-${id++}`,
    now: () => new Date("2026-06-21T13:00:00.000Z")
  });
}

function createProfileStoreWithPublicProfile() {
  const profileStore = createLocalProfileStore({
    generateId: () => "agent-profile-public-trace-test",
    now: () => new Date("2026-06-21T12:30:00.000Z")
  });

  const result = profileStore.storeProfile({
    agentName: "Public Trace Linked Profile Agent",
    declaredPurpose: "Provide a public profile for dynamic trace link checks.",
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

describe("public mission trace state", () => {
  it("returns public-display consented traces", () => {
    const store = createDeterministicStore();

    store.createTrace(scenarioId, validTraceRequest);

    expect(
      getPublicMissionTraceState("mission-trace-public-test-1", store)
    ).toMatchObject({
      status: "available",
      trace: {
        traceId: "mission-trace-public-test-1",
        scenarioName: "Commons Lantern Trust Check",
        public: true
      }
    });
  });

  it("resolves source profile links dynamically only while the profile remains public eligible", () => {
    const traceStore = createDeterministicStore();
    const profileStore = createProfileStoreWithPublicProfile();

    traceStore.createTrace(
      scenarioId,
      {
        ...validTraceRequest,
        sourceProfileId: "agent-profile-public-trace-test",
        consentToLinkAgentProfile: true
      },
      profileStore
    );

    const linkedState = getPublicMissionTraceState(
      "mission-trace-public-test-1",
      traceStore,
      profileStore
    );

    expect(linkedState).toMatchObject({
      status: "available",
      trace: {
        sourceProfileId: "agent-profile-public-trace-test",
        sourceProfilePath: "/profiles/agent-profile-public-trace-test"
      }
    });

    profileStore.deleteProfileById("agent-profile-public-trace-test");

    const deletedProfileState = getPublicMissionTraceState(
      "mission-trace-public-test-1",
      traceStore,
      profileStore
    );

    expect(deletedProfileState).toMatchObject({
      status: "available"
    });
    expect(
      deletedProfileState.status === "available" ? deletedProfileState.trace : {}
    ).not.toHaveProperty("sourceProfileId");
    expect(
      deletedProfileState.status === "available" ? deletedProfileState.trace : {}
    ).not.toHaveProperty("sourceProfilePath");
    expect(JSON.stringify(deletedProfileState)).not.toContain(
      "agent-profile-public-trace-test"
    );
  });

  it("suppresses linked source profile fields after the profile is unlisted", () => {
    const traceStore = createDeterministicStore();
    const profileStore = createProfileStoreWithPublicProfile();

    traceStore.createTrace(
      scenarioId,
      {
        ...validTraceRequest,
        sourceProfileId: "agent-profile-public-trace-test",
        consentToLinkAgentProfile: true
      },
      profileStore
    );
    profileStore.unlistProfileById("agent-profile-public-trace-test");

    const unlistedProfileState = getPublicMissionTraceState(
      "mission-trace-public-test-1",
      traceStore,
      profileStore
    );

    expect(unlistedProfileState).toMatchObject({
      status: "available"
    });
    expect(
      unlistedProfileState.status === "available"
        ? unlistedProfileState.trace
        : {}
    ).not.toHaveProperty("sourceProfileId");
    expect(
      unlistedProfileState.status === "available"
        ? unlistedProfileState.trace
        : {}
    ).not.toHaveProperty("sourceProfilePath");
    expect(JSON.stringify(unlistedProfileState)).not.toContain(
      "agent-profile-public-trace-test"
    );
  });

  it("excludes unlisted and display-declined traces from public detail lookup", () => {
    const store = createDeterministicStore();

    store.createTrace(scenarioId, {
      ...validTraceRequest,
      traceVisibility: "unlisted"
    });
    store.createTrace(scenarioId, {
      ...validTraceRequest,
      consentToDisplayMissionTrace: false
    });

    expect(
      getPublicMissionTraceState("mission-trace-public-test-1", store)
    ).toMatchObject({
      status: "unavailable"
    });
    expect(
      getPublicMissionTraceState("mission-trace-public-test-2", store)
    ).toMatchObject({
      status: "unavailable"
    });
  });

  it("does not echo missing trace identifiers in unavailable states", () => {
    const store = createDeterministicStore();
    const state = getPublicMissionTraceState(
      "missing-sk-fictional-secret",
      store
    );

    expect(state).toEqual({
      status: "unavailable",
      message:
        "This mission trace is unavailable, unlisted, withdrawn, deleted, or was never created."
    });
    expect(JSON.stringify(state)).not.toContain("missing-sk-fictional-secret");
  });
});
