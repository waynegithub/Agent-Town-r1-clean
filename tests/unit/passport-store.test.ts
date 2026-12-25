import { describe, expect, it } from "vitest";
import { createLocalPassportStore } from "../../src/domain/passport-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";

const validSubmitRequest = {
  agentName: "Atlas Passport Agent",
  agentHomepageUrl: "https://agents.example/atlas-passport",
  operatorName: "Atlas Passport Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/private-callback",
  declaredPurpose: "Visit Agent Town and create a fictional public passport.",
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

const validPassportRequest = {
  profileId: "agent-profile-test-001",
  consentToCreatePassport: true,
  passportVisibility: "public",
  consentToDisplayPassport: true
};

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "passport-token",
  password: "fictional-password",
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

function createStores() {
  return {
    profileStore: createLocalProfileStore({
      generateId: () => "agent-profile-test-001",
      now: () => new Date("2026-06-21T09:30:00.000Z")
    }),
    passportStore: createLocalPassportStore({
      generateId: () => "agent-passport-test-001",
      now: () => new Date("2026-06-21T10:45:00.000Z")
    })
  };
}

describe("local passport store", () => {
  it("creates a public passport from an eligible submitted profile after explicit passport consent", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.storeProfile(validSubmitRequest);

    const result = passportStore.createPassport(
      validPassportRequest,
      profileStore
    );

    expect(result).toMatchObject({
      valid: true,
      created: true,
      stored: true,
      public: true,
      rejected: false,
      message:
        "Passport created locally after explicit passport creation and public display consent.",
      passport: {
        passportId: "agent-passport-test-001",
        sourceProfileId: "agent-profile-test-001",
        agentName: "Atlas Passport Agent",
        operatorName: "Atlas Passport Lab",
        declaredPurpose:
          "Visit Agent Town and create a fictional public passport.",
        declaredCapabilities: validSubmitRequest.declaredCapabilities,
        modelProvider: "Example Local Runtime",
        passportVisibility: "public",
        consentToCreatePassport: true,
        consentToDisplayPassport: true,
        createdAt: "2026-06-21T10:45:00.000Z",
        profileSubmittedAt: "2026-06-21T09:30:00.000Z"
      }
    });
    expect(
      passportStore.readPassportById("agent-passport-test-001")
    ).toEqual(result.valid ? result.passport : undefined);
  });

  it("does not create a passport from profile consent alone", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.storeProfile(validSubmitRequest);

    for (const payload of [
      { profileId: "agent-profile-test-001" },
      {
        ...validPassportRequest,
        consentToCreatePassport: false
      },
      {
        ...validPassportRequest,
        consentToDisplayPassport: false
      }
    ]) {
      const result = passportStore.createPassport(payload, profileStore);

      expect(result).toMatchObject({
        valid: false,
        created: false,
        stored: false,
        public: false
      });
    }

    expect(
      passportStore.readPassportById("agent-passport-test-001")
    ).toBeUndefined();
  });

  it("rejects missing, deleted, or unlisted source profiles without echoing source identifiers", () => {
    const { profileStore, passportStore } = createStores();

    const missingResult = passportStore.createPassport(
      { ...validPassportRequest, profileId: "missing-sk-fictional-secret" },
      profileStore
    );

    profileStore.storeProfile(validSubmitRequest);
    profileStore.unlistProfileById("agent-profile-test-001");

    const unlistedResult = passportStore.createPassport(
      validPassportRequest,
      profileStore
    );

    const serializedResult = JSON.stringify({ missingResult, unlistedResult });

    expect(missingResult).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      public: false,
      message:
        "Passport creation requires an existing public-display eligible submitted profile."
    });
    expect(unlistedResult).toMatchObject(missingResult);
    expect(serializedResult).not.toContain("missing-sk-fictional-secret");
    expect(serializedResult).not.toContain("Atlas Passport Agent");
  });

  it("rejects unknown forbidden fields without echoing their names or values", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.storeProfile(validSubmitRequest);

    const result = passportStore.createPassport(
      {
        ...validPassportRequest,
        ...forbiddenPayload
      },
      profileStore
    );
    const serializedResult = JSON.stringify(result);

    expect(result).toMatchObject({
      valid: false,
      created: false,
      stored: false,
      public: false,
      message: "Passport creation failed validation.",
      errors: [
        {
          path: "passport",
          message: "Request contains unsupported passport fields."
        }
      ]
    });

    for (const forbiddenText of [
      ...Object.keys(forbiddenPayload),
      ...Object.values(forbiddenPayload).flatMap((value) =>
        typeof value === "string" || typeof value === "number"
          ? [String(value)]
          : Object.values(value).map(String)
      )
    ]) {
      expect(serializedResult).not.toContain(forbiddenText);
    }
  });

  it("returns defensive copies instead of mutable passport records", () => {
    const { profileStore, passportStore } = createStores();
    profileStore.storeProfile(validSubmitRequest);
    passportStore.createPassport(validPassportRequest, profileStore);

    const passport = passportStore.readPassportById("agent-passport-test-001");
    passport?.declaredCapabilities.push("mutated outside passport store");

    expect(
      passportStore.readPassportById("agent-passport-test-001")
    ).toMatchObject({
      declaredCapabilities: validSubmitRequest.declaredCapabilities
    });

    const listedPassport =
      passportStore.listStoredPassportsForInternalUse()[0];
    listedPassport.declaredCapabilities.push("mutated from list");

    expect(
      passportStore.listStoredPassportsForInternalUse()[0]
        .declaredCapabilities
    ).toEqual(validSubmitRequest.declaredCapabilities);
  });
});
