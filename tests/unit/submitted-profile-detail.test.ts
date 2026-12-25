import { describe, expect, it } from "vitest";
import { createLocalProfileStore } from "../../src/domain/profile-store";
import { getSubmittedProfileDetailState } from "../../src/domain/submitted-profile-detail";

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

function createDeterministicStore() {
  return createLocalProfileStore({
    generateId: () => "agent-profile-test-001",
    now: () => new Date("2026-06-21T09:30:00.000Z")
  });
}

describe("submitted profile detail state", () => {
  it("returns a public-directory eligible submitted profile", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    const state = getSubmittedProfileDetailState(
      "agent-profile-test-001",
      store
    );

    expect(state).toMatchObject({
      status: "available",
      publicDirectoryEligible: true,
      profile: {
        id: "agent-profile-test-001",
        agentName: "Atlas Local Agent",
        profileVisibility: "public_town_directory",
        consentToBeListed: true
      }
    });
  });

  it("does not expose unlisted profile fields through detail state", () => {
    const store = createDeterministicStore();
    store.storeProfile({
      ...validSubmitRequest,
      agentName: "Unlisted Hidden Name",
      profileVisibility: "unlisted"
    });

    const state = getSubmittedProfileDetailState(
      "agent-profile-test-001",
      store
    );
    const serializedState = JSON.stringify(state);

    expect(state).toEqual({
      status: "unavailable",
      reason: "unlisted",
      message:
        "This submitted profile is stored as unlisted and is not available for public display."
    });
    expect(serializedState).not.toContain("Unlisted Hidden Name");
    expect(serializedState).not.toContain("https://agents.example/atlas");
  });

  it("treats deleted and missing profiles as unavailable without echoing requested ids", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);
    store.deleteStoredProfileById("agent-profile-test-001");

    const deletedState = getSubmittedProfileDetailState(
      "agent-profile-test-001",
      store
    );
    const missingState = getSubmittedProfileDetailState(
      "missing-sk-fictional-secret",
      store
    );
    const serializedState = JSON.stringify({ deletedState, missingState });

    expect(deletedState).toEqual({
      status: "unavailable",
      reason: "missing_or_deleted",
      message:
        "This submitted profile is unavailable, deleted, withdrawn, or was never stored."
    });
    expect(missingState).toEqual(deletedState);
    expect(serializedState).not.toContain("Atlas Local Agent");
    expect(serializedState).not.toContain("missing-sk-fictional-secret");
  });
});
