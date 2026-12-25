import { describe, expect, it } from "vitest";
import { getPublicPassportDirectoryState } from "../../src/domain/public-passport-directory";
import { createLocalPassportStore } from "../../src/domain/passport-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";

const publicSubmitRequest = {
  agentName: "Directory Passport Agent",
  agentHomepageUrl: "https://agents.example/directory-passport",
  operatorName: "Directory Passport Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "List a fictional public passport safely.",
  declaredCapabilities: ["read public proof surfaces", "inspect proof hub"],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
};

function sequenceId(prefix: string) {
  let next = 1;
  return () => `${prefix}-${String(next++).padStart(4, "0")}`;
}

function createStores() {
  return {
    profileStore: createLocalProfileStore({
      generateId: sequenceId("agent-profile-directory"),
      now: () => new Date("2026-06-21T09:30:00.000Z")
    }),
    passportStore: createLocalPassportStore({
      generateId: sequenceId("agent-passport-directory"),
      now: () => new Date("2026-06-21T10:45:00.000Z")
    })
  };
}

describe("public passport directory state", () => {
  it("lists public passports whose source profiles remain public-directory eligible", () => {
    const { profileStore, passportStore } = createStores();
    const profileResult = profileStore.storeProfile(publicSubmitRequest);

    if (!profileResult.valid) {
      throw new Error("expected test profile to store");
    }

    passportStore.createPassport(
      {
        profileId: profileResult.profile.id,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      },
      profileStore
    );

    expect(
      getPublicPassportDirectoryState(passportStore, profileStore)
    ).toMatchObject({
      passports: [
        {
          passportId: "agent-passport-directory-0001",
          sourceProfileId: "agent-profile-directory-0001",
          agentName: "Directory Passport Agent",
          declaredPurpose: "List a fictional public passport safely.",
          declaredCapabilities: [
            "read public proof surfaces",
            "inspect proof hub"
          ],
          operatorName: "Directory Passport Lab",
          modelProvider: "Example Local Runtime",
          agentHomepageUrl: "https://agents.example/directory-passport",
          operatorUrl: "https://agents.example",
          contactUrl: "https://agents.example/contact",
          createdAt: "2026-06-21T10:45:00.000Z"
        }
      ]
    });
  });

  it("suppresses passports when their source profile is deleted or unlisted", () => {
    const { profileStore, passportStore } = createStores();
    const deletedProfile = profileStore.storeProfile({
      ...publicSubmitRequest,
      agentName: "Deleted Passport Source"
    });
    const unlistedProfile = profileStore.storeProfile({
      ...publicSubmitRequest,
      agentName: "Unlisted Passport Source"
    });
    const visibleProfile = profileStore.storeProfile({
      ...publicSubmitRequest,
      agentName: "Still Listed Passport Source"
    });

    if (!deletedProfile.valid || !unlistedProfile.valid || !visibleProfile.valid) {
      throw new Error("expected test profiles to store");
    }

    for (const profileId of [
      deletedProfile.profile.id,
      unlistedProfile.profile.id,
      visibleProfile.profile.id
    ]) {
      passportStore.createPassport(
        {
          profileId,
          consentToCreatePassport: true,
          passportVisibility: "public",
          consentToDisplayPassport: true
        },
        profileStore
      );
    }

    profileStore.deleteProfileById(deletedProfile.profile.id);
    profileStore.unlistProfileById(unlistedProfile.profile.id);

    const state = getPublicPassportDirectoryState(passportStore, profileStore);
    const serializedState = JSON.stringify(state);

    expect(state.passports).toHaveLength(1);
    expect(state.passports[0]).toMatchObject({
      sourceProfileId: visibleProfile.profile.id,
      agentName: "Still Listed Passport Source"
    });
    expect(serializedState).not.toContain("Deleted Passport Source");
    expect(serializedState).not.toContain("Unlisted Passport Source");
  });

  it("returns only passport fields and defensive copies", () => {
    const { profileStore, passportStore } = createStores();
    const profileResult = profileStore.storeProfile(publicSubmitRequest);

    if (!profileResult.valid) {
      throw new Error("expected test profile to store");
    }

    passportStore.createPassport(
      {
        profileId: profileResult.profile.id,
        consentToCreatePassport: true,
        passportVisibility: "public",
        consentToDisplayPassport: true
      },
      profileStore
    );

    const firstState = getPublicPassportDirectoryState(passportStore, profileStore);
    const serializedState = JSON.stringify(firstState);

    expect(serializedState).not.toContain("private-callback");
    expect(serializedState).not.toContain("callbackUrl");

    firstState.passports[0].declaredCapabilities.push("mutated outside helper");

    expect(
      getPublicPassportDirectoryState(passportStore, profileStore).passports[0]
        .declaredCapabilities
    ).toEqual(["read public proof surfaces", "inspect proof hub"]);
  });
});
