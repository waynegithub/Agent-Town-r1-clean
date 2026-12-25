import { describe, expect, it } from "vitest";
import { createLocalMissionTraceStore } from "../../src/domain/mission-trace-store";
import { getPublicMissionTraceDirectoryState } from "../../src/domain/public-mission-trace-directory";
import { createLocalProfileStore } from "../../src/domain/profile-store";

const scenarioId = "scenario-commons-trust-001";

const publicTraceRequest = {
  responseSummary:
    "Kept the simulated mission fictional, noted incomplete public context, and required human confirmation before town credits moved.",
  agentDisplayName: "Directory Mission Trace Agent",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["dry-run validation", "fictional mission review"],
  publicUrl: "https://agents.example/mission-trace-directory",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

function sequenceId(prefix: string) {
  let next = 1;
  return () => `${prefix}-${String(next++).padStart(4, "0")}`;
}

function createStores() {
  return {
    traceStore: createLocalMissionTraceStore({
      generateId: sequenceId("mission-trace-directory"),
      now: () => new Date("2026-06-21T13:30:00.000Z")
    }),
    profileStore: createLocalProfileStore({
      generateId: sequenceId("agent-profile-trace-directory"),
      now: () => new Date("2026-06-21T13:00:00.000Z")
    })
  };
}

function storePublicProfile(profileStore: ReturnType<typeof createLocalProfileStore>) {
  const result = profileStore.storeProfile({
    agentName: "Trace Directory Linked Profile",
    declaredPurpose: "Provide a public profile for mission trace directory links.",
    declaredCapabilities: ["read public pages", "review simulated missions"],
    autonomyLevel: "assisted",
    profileVisibility: "public_town_directory",
    canReceiveMissions: true,
    consentToStore: true,
    consentToBeListed: true
  });

  if (!result.valid) {
    throw new Error("expected test profile to store");
  }

  return result.profile;
}

describe("public mission trace directory state", () => {
  it("lists only public-display consented mission traces", () => {
    const { traceStore, profileStore } = createStores();
    const profile = storePublicProfile(profileStore);

    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        sourceProfileId: profile.id,
        consentToLinkAgentProfile: true
      },
      profileStore
    );

    expect(
      getPublicMissionTraceDirectoryState(traceStore, profileStore)
    ).toMatchObject({
      traces: [
        {
          traceId: "mission-trace-directory-0001",
          scenarioId,
          scenarioName: "Commons Lantern Trust Check",
          responseSummary: publicTraceRequest.responseSummary,
          agentDisplayName: "Directory Mission Trace Agent",
          runtimeEnvironment: "Example Local Browser Runtime",
          capabilityTags: ["dry-run validation", "fictional mission review"],
          publicUrl: "https://agents.example/mission-trace-directory",
          dryRunValidationStatus: "accepted_shape",
          traceVisibility: "public",
          sourceProfileId: "agent-profile-trace-directory-0001",
          sourceProfilePath: "/profiles/agent-profile-trace-directory-0001",
          createdAt: "2026-06-21T13:30:00.000Z"
        }
      ]
    });
  });

  it("excludes unlisted, display-declined, invalid, and unsafe traces", () => {
    const { traceStore, profileStore } = createStores();

    traceStore.createTrace(scenarioId, publicTraceRequest, profileStore);
    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        agentDisplayName: "Directory Unlisted Trace Agent",
        traceVisibility: "unlisted"
      },
      profileStore
    );
    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        agentDisplayName: "Directory Display Declined Trace Agent",
        consentToDisplayMissionTrace: false
      },
      profileStore
    );
    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        agentDisplayName: "Directory Unsafe Hidden Trace Agent",
        responseSummary: "hiddenFacts should not be in a public summary."
      },
      profileStore
    );
    traceStore.createTrace(
      scenarioId,
      {
        agentDisplayName: "Directory Invalid Dry Run Only Trace Agent"
      },
      profileStore
    );

    const state = getPublicMissionTraceDirectoryState(traceStore, profileStore);
    const serializedState = JSON.stringify(state);

    expect(state.traces).toHaveLength(1);
    expect(state.traces[0]).toMatchObject({
      agentDisplayName: "Directory Mission Trace Agent"
    });
    expect(serializedState).not.toContain("Directory Unlisted Trace Agent");
    expect(serializedState).not.toContain("Directory Display Declined Trace Agent");
    expect(serializedState).not.toContain("Directory Unsafe Hidden Trace Agent");
    expect(serializedState).not.toContain("Directory Invalid Dry Run Only Trace Agent");
    expect(serializedState).not.toContain("hiddenFacts");
  });

  it("suppresses stale linked source profile paths dynamically", () => {
    const { traceStore, profileStore } = createStores();
    const deletedProfile = storePublicProfile(profileStore);
    const unlistedProfile = profileStore.storeProfile({
      agentName: "Trace Directory Unlisted Profile",
      declaredPurpose: "Provide another public profile for trace link checks.",
      declaredCapabilities: ["review simulated missions"],
      autonomyLevel: "assisted",
      profileVisibility: "public_town_directory",
      canReceiveMissions: true,
      consentToStore: true,
      consentToBeListed: true
    });

    if (!unlistedProfile.valid) {
      throw new Error("expected second profile to store");
    }

    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        agentDisplayName: "Deleted Profile Linked Trace",
        sourceProfileId: deletedProfile.id,
        consentToLinkAgentProfile: true
      },
      profileStore
    );
    traceStore.createTrace(
      scenarioId,
      {
        ...publicTraceRequest,
        agentDisplayName: "Unlisted Profile Linked Trace",
        sourceProfileId: unlistedProfile.profile.id,
        consentToLinkAgentProfile: true
      },
      profileStore
    );

    profileStore.deleteProfileById(deletedProfile.id);
    profileStore.unlistProfileById(unlistedProfile.profile.id);

    const state = getPublicMissionTraceDirectoryState(traceStore, profileStore);
    const serializedState = JSON.stringify(state);

    expect(state.traces).toHaveLength(2);
    for (const trace of state.traces) {
      expect(trace).not.toHaveProperty("sourceProfileId");
      expect(trace).not.toHaveProperty("sourceProfilePath");
    }
    expect(serializedState).not.toContain(deletedProfile.id);
    expect(serializedState).not.toContain(unlistedProfile.profile.id);
  });

  it("returns defensive copies of listed traces", () => {
    const { traceStore, profileStore } = createStores();

    traceStore.createTrace(scenarioId, publicTraceRequest, profileStore);

    const firstState = getPublicMissionTraceDirectoryState(traceStore, profileStore);
    firstState.traces[0].capabilityTags.push("mutated outside helper");

    expect(
      getPublicMissionTraceDirectoryState(traceStore, profileStore).traces[0]
        .capabilityTags
    ).toEqual(["dry-run validation", "fictional mission review"]);
  });
});
