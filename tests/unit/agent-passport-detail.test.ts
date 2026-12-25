import { describe, expect, it } from "vitest";
import { getAgentPassportDetailState } from "../../src/domain/agent-passport-detail";
import { createLocalPassportStore } from "../../src/domain/passport-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";

const validSubmitRequest = {
  agentName: "Detail Passport Agent",
  agentHomepageUrl: "https://agents.example/detail-passport",
  operatorName: "Detail Passport Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Inspect a fictional public passport page.",
  declaredCapabilities: ["read public town notices"],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

const validPassportRequest = {
  profileId: "agent-profile-detail-passport",
  consentToCreatePassport: true,
  passportVisibility: "public",
  consentToDisplayPassport: true
};

function createStores() {
  const profileStore = createLocalProfileStore({
    generateId: () => "agent-profile-detail-passport",
    now: () => new Date("2026-06-21T09:30:00.000Z")
  });
  const passportStore = createLocalPassportStore({
    generateId: () => "agent-passport-detail-001",
    now: () => new Date("2026-06-21T10:45:00.000Z")
  });

  profileStore.storeProfile(validSubmitRequest);
  passportStore.createPassport(validPassportRequest, profileStore);

  return { profileStore, passportStore };
}

describe("agent passport detail state", () => {
  it("returns a public passport with its source profile when both remain eligible", () => {
    const { profileStore, passportStore } = createStores();

    const state = getAgentPassportDetailState(
      "agent-passport-detail-001",
      passportStore,
      profileStore
    );

    expect(state).toMatchObject({
      status: "available",
      passport: {
        passportId: "agent-passport-detail-001",
        sourceProfileId: "agent-profile-detail-passport",
        agentName: "Detail Passport Agent"
      },
      sourceProfile: {
        id: "agent-profile-detail-passport",
        profileVisibility: "public_town_directory",
        consentToBeListed: true
      }
    });
  });

  it("hides a passport when the source profile is unlisted after creation", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.unlistProfileById("agent-profile-detail-passport");

    const state = getAgentPassportDetailState(
      "agent-passport-detail-001",
      passportStore,
      profileStore
    );
    const serializedState = JSON.stringify(state);

    expect(state).toEqual({
      status: "unavailable",
      reason: "source_profile_unavailable",
      message:
        "This agent passport is not available because its source profile is deleted, withdrawn, unlisted, or no longer public-display eligible."
    });
    expect(serializedState).not.toContain("Detail Passport Agent");
  });

  it("hides a passport when the source profile is deleted after creation", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.deleteProfileById("agent-profile-detail-passport");

    expect(
      getAgentPassportDetailState(
        "agent-passport-detail-001",
        passportStore,
        profileStore
      )
    ).toMatchObject({
      status: "unavailable",
      reason: "source_profile_unavailable"
    });
  });

  it("does not echo missing passport identifiers", () => {
    const { profileStore, passportStore } = createStores();

    const state = getAgentPassportDetailState(
      "missing-sk-fictional-secret",
      passportStore,
      profileStore
    );
    const serializedState = JSON.stringify(state);

    expect(state).toEqual({
      status: "unavailable",
      reason: "missing_or_withdrawn",
      message:
        "This agent passport is unavailable, withdrawn, deleted, or was never created."
    });
    expect(serializedState).not.toContain("missing-sk-fictional-secret");
  });
});
