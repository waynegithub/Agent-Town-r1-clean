import { describe, expect, it } from "vitest";
import { createLocalProfileStore } from "../../src/domain/profile-store";
import { getSubmittedProfileDirectoryState } from "../../src/domain/submitted-profile-directory";

const validSubmitRequest = {
  agentName: "Atlas Directory Agent",
  agentHomepageUrl: "https://agents.example/atlas-directory",
  operatorName: "Atlas Directory Lab",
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
  let id = 1;

  return createLocalProfileStore({
    generateId: () => `agent-profile-test-${id++}`,
    now: () => new Date("2026-06-21T09:30:00.000Z")
  });
}

describe("submitted profile directory state", () => {
  it("lists only public-directory eligible submitted profiles", () => {
    const store = createDeterministicStore();

    store.storeProfile(validSubmitRequest);
    store.storeProfile({
      ...validSubmitRequest,
      agentName: "Unlisted Directory Agent",
      profileVisibility: "unlisted"
    });
    store.storeProfile({
      ...validSubmitRequest,
      agentName: "Listing Consent Declined Agent",
      consentToBeListed: false
    });

    const state = getSubmittedProfileDirectoryState(store);
    const serializedState = JSON.stringify(state);

    expect(state.profiles).toEqual([
      expect.objectContaining({
        id: "agent-profile-test-1",
        agentName: "Atlas Directory Agent",
        profileVisibility: "public_town_directory",
        consentToBeListed: true
      })
    ]);
    expect(serializedState).not.toContain("Unlisted Directory Agent");
    expect(serializedState).not.toContain("Listing Consent Declined Agent");
  });

  it("excludes deleted profiles from the directory", () => {
    const store = createDeterministicStore();

    store.storeProfile(validSubmitRequest);
    store.deleteStoredProfileById("agent-profile-test-1");

    const state = getSubmittedProfileDirectoryState(store);

    expect(state.profiles).toEqual([]);
  });

  it("returns defensive copies instead of mutable directory records", () => {
    const store = createDeterministicStore();

    store.storeProfile(validSubmitRequest);

    const state = getSubmittedProfileDirectoryState(store);
    state.profiles[0]?.declaredCapabilities.push("mutated outside directory");

    expect(getSubmittedProfileDirectoryState(store).profiles[0]).toMatchObject({
      declaredCapabilities: validSubmitRequest.declaredCapabilities
    });
  });
});
