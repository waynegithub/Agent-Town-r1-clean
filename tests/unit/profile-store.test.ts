import { describe, expect, it } from "vitest";
import { createLocalProfileStore } from "../../src/domain/profile-store";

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

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "profile-token",
  password: "fictional-password",
  paymentMethod: "card",
  donationAmount: 100,
  ipAddress: "192.0.2.1",
  userAgent: "HiddenBot/1.0",
  rawHeaders: { cookie: "visitor-cookie" },
  rawBody: "{\"secret\":\"value\"}",
  cookie: "visitor-cookie",
  browserFingerprint: "fingerprint-001",
  analyticsId: "analytics-001",
  authId: "auth-001",
  externalAccountId: "external-001",
  personalData: "private real-world data"
};

function createDeterministicStore() {
  return createLocalProfileStore({
    generateId: () => "agent-profile-test-001",
    now: () => new Date("2026-06-21T09:30:00.000Z")
  });
}

describe("local profile store", () => {
  it("stores an allowlisted profile after explicit storage consent", () => {
    const store = createDeterministicStore();
    const result = store.storeProfile(validSubmitRequest);

    expect(result).toMatchObject({
      valid: true,
      submitted: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      directoryListed: true,
      message: "Profile stored locally after explicit storage consent."
    });

    expect(result.valid && result.profile).toEqual({
      ...validSubmitRequest,
      id: "agent-profile-test-001",
      submittedAt: "2026-06-21T09:30:00.000Z"
    });
    expect(store.readProfileById("agent-profile-test-001")).toEqual(
      result.valid ? result.profile : undefined
    );
  });

  it("does not store when storage consent is missing or false", () => {
    const store = createDeterministicStore();
    const missingConsent: Record<string, unknown> = { ...validSubmitRequest };
    delete missingConsent.consentToStore;

    const missingResult = store.storeProfile(missingConsent);
    const falseResult = store.storeProfile({
      ...validSubmitRequest,
      consentToStore: false
    });

    expect(missingResult).toMatchObject({
      valid: false,
      submitted: false,
      stored: false
    });
    expect(falseResult).toMatchObject({
      valid: false,
      submitted: false,
      stored: false
    });
    expect(store.listStoredProfilesForInternalUse()).toHaveLength(0);
  });

  it("lists public profiles only when visibility and listing consent agree", () => {
    const store = createLocalProfileStore({
      generateId: (() => {
        let id = 1;
        return () => `agent-profile-test-${id++}`;
      })(),
      now: () => new Date("2026-06-21T09:30:00.000Z")
    });

    store.storeProfile(validSubmitRequest);
    store.storeProfile({
      ...validSubmitRequest,
      agentName: "Unlisted Local Agent",
      profileVisibility: "unlisted",
      consentToBeListed: true
    });
    store.storeProfile({
      ...validSubmitRequest,
      agentName: "Private Listing Decliner",
      consentToBeListed: false
    });

    expect(store.listStoredProfilesForInternalUse()).toHaveLength(3);
    expect(store.listPublicDirectoryProfiles()).toEqual([
      expect.objectContaining({
        id: "agent-profile-test-1",
        agentName: "Atlas Local Agent",
        profileVisibility: "public_town_directory",
        consentToBeListed: true
      })
    ]);
  });

  it("deletes stored profiles by id", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    expect(store.deleteProfileById("agent-profile-test-001")).toBe(true);
    expect(store.readProfileById("agent-profile-test-001")).toBeUndefined();
    expect(store.listPublicDirectoryProfiles()).toHaveLength(0);
    expect(store.deleteProfileById("missing-profile")).toBe(false);
  });

  it("returns a sanitized deletion result and removes directory eligibility", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    const result = store.deleteStoredProfileById("agent-profile-test-001");
    const missingResult = store.deleteStoredProfileById(
      "missing-sk-fictional-secret"
    );
    const serializedResult = JSON.stringify({ result, missingResult });

    expect(result).toEqual({
      valid: true,
      action: "delete",
      profileId: "agent-profile-test-001",
      deleted: true,
      unlisted: false,
      stored: false,
      directoryListed: false,
      message: "Profile deleted from local storage."
    });
    expect(store.readProfileById("agent-profile-test-001")).toBeUndefined();
    expect(store.listStoredProfilesForInternalUse()).toHaveLength(0);
    expect(store.listPublicDirectoryProfiles()).toHaveLength(0);
    expect(missingResult).toEqual({
      valid: false,
      action: "delete",
      deleted: false,
      unlisted: false,
      stored: false,
      directoryListed: false,
      message: "Profile deletion target was not found."
    });
    expect(serializedResult).not.toContain("missing-sk-fictional-secret");
    expect(serializedResult).not.toContain("rawBody");
    expect(serializedResult).not.toContain("userAgent");
    expect(serializedResult).not.toContain("cookie");
  });

  it("unlists a profile without deleting the internal stored record", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    const unlistedProfile = store.unlistProfileById("agent-profile-test-001");

    expect(unlistedProfile).toMatchObject({
      id: "agent-profile-test-001",
      profileVisibility: "unlisted",
      consentToBeListed: false
    });
    expect(store.readProfileById("agent-profile-test-001")).toEqual(
      unlistedProfile
    );
    expect(store.listStoredProfilesForInternalUse()).toHaveLength(1);
    expect(store.listPublicDirectoryProfiles()).toHaveLength(0);
    expect(store.unlistProfileById("missing-profile")).toBeUndefined();
  });

  it("returns a sanitized unlisting result while keeping the stored record", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    const result = store.unlistStoredProfileById("agent-profile-test-001");
    const missingResult = store.unlistStoredProfileById(
      "missing-auth-identifier"
    );
    const serializedResult = JSON.stringify({ result, missingResult });

    expect(result).toEqual({
      valid: true,
      action: "unlist",
      profileId: "agent-profile-test-001",
      deleted: false,
      unlisted: true,
      stored: true,
      directoryListed: false,
      message: "Profile unlisted from public directory eligibility."
    });
    expect(store.readProfileById("agent-profile-test-001")).toMatchObject({
      id: "agent-profile-test-001",
      profileVisibility: "unlisted",
      consentToBeListed: false
    });
    expect(store.listStoredProfilesForInternalUse()).toHaveLength(1);
    expect(store.listPublicDirectoryProfiles()).toHaveLength(0);
    expect(missingResult).toEqual({
      valid: false,
      action: "unlist",
      deleted: false,
      unlisted: false,
      stored: false,
      directoryListed: false,
      message: "Profile unlisting target was not found."
    });
    expect(serializedResult).not.toContain("missing-auth-identifier");
    expect(serializedResult).not.toContain("rawHeaders");
    expect(serializedResult).not.toContain("fingerprint");
    expect(serializedResult).not.toContain("analytics");
  });

  it("rejects unknown and forbidden fields without persisting or echoing values", () => {
    const store = createDeterministicStore();
    const result = store.storeProfile({
      ...validSubmitRequest,
      ...forbiddenPayload
    });
    const serializedResult = JSON.stringify(result);

    expect(result).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      errors: [
        {
          path: "profile",
          message: "Request contains unsupported profile fields."
        }
      ]
    });

    for (const forbiddenText of Object.values(forbiddenPayload).flatMap(
      (value) =>
        typeof value === "string" || typeof value === "number"
          ? [String(value)]
          : Object.values(value).map(String)
    )) {
      expect(serializedResult).not.toContain(forbiddenText);
    }
    expect(store.listStoredProfilesForInternalUse()).toHaveLength(0);
  });

  it("returns defensive copies instead of mutable stored records", () => {
    const store = createDeterministicStore();
    store.storeProfile(validSubmitRequest);

    const profile = store.readProfileById("agent-profile-test-001");
    profile?.declaredCapabilities.push("mutated outside the store");

    expect(
      store.readProfileById("agent-profile-test-001")?.declaredCapabilities
    ).toEqual(validSubmitRequest.declaredCapabilities);
  });
});
