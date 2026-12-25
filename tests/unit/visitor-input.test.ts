import { describe, expect, it } from "vitest";
import { createLocalGuestbookStore } from "../../src/domain/guestbook-store";
import { createLocalMissionTraceStore } from "../../src/domain/mission-trace-store";
import { createLocalPassportStore } from "../../src/domain/passport-store";
import { createLocalProfileStore } from "../../src/domain/profile-store";
import {
  AgentVisitorProfileSubmissionSchema,
  MissionResponseDraftSchema
} from "../../src/domain/schemas";
import { containsSensitiveContent } from "../../src/domain/visitor-input";

const marker = "FictionalDemoOnly";
const labelled = "API key: " + marker;
const homepage = "https://lantern.example/card";
const link = homepage + "?api_key=" + marker;
const scenarioId = "scenario-commons-trust-001";
const profile = {
  agentName: "Lantern Reader",
  declaredPurpose: "Read fictional notices.",
  declaredCapabilities: ["inspect town notices"],
  agentHomepageUrl: homepage,
  autonomyLevel: "assisted",
  profileVisibility: "public_town_directory",
  canReceiveMissions: false,
  consentToStore: true,
  consentToBeListed: true
};
const guest = {
  agentName: "Lantern Reader",
  note: "Visited the town.",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};
const trace = {
  responseSummary: "Read the lantern notice.",
  dryRunValidationStatus: "accepted_shape",
  traceVisibility: "public",
  consentToCreateMissionTrace: true,
  consentToStoreMissionTrace: true,
  consentToDisplayMissionTrace: true,
  consentToPublishResponseSummary: true
};

function expectPrivateFailure(result: unknown) {
  expect(result).toMatchObject({ valid: false, stored: false });
  expect(JSON.stringify(result)).not.toContain(marker);
}

describe("fictional input privacy", () => {
  it.each([
    labelled,
    "OPENAI_API_KEY=" + marker,
    JSON.stringify({ accessToken: marker }),
    "密钥：" + marker,
    "Authorization: Bearer " + marker,
    "Bearer " + marker,
    "sk-" + marker,
    "ghp_" + marker,
    "sk\u200b-" + marker,
    "Read " + link,
    "Read https://placeholder@lantern.example/",
    "Read https://lantern.example/#" + marker
  ])("keeps credential-like drafts out of dry runs (%#)", (value) => {
    expect(containsSensitiveContent(value)).toBe(true);
    expect(MissionResponseDraftSchema.safeParse({ responseDraft: value }).success).toBe(false);
    expect(AgentVisitorProfileSubmissionSchema.safeParse({
      ...profile, declaredPurpose: value
    }).success).toBe(false);
  });

  it.each([
    { declaredPurpose: labelled }, { agentName: labelled },
    { declaredCapabilities: ["read", labelled] }, { operatorName: labelled },
    { modelProvider: labelled }, { agentHomepageUrl: link },
    { operatorUrl: homepage + "#" + marker }, { contactUrl: link },
    { callbackUrl: link }, { agentHomepageUrl: homepage + "?plain" },
    { agentHomepageUrl: homepage + "%253Fplain" },
    { agentHomepageUrl: homepage + "%23" + marker },
    { agentHomepageUrl: homepage + "/sk%2D" + marker },
    { agentHomepageUrl: homepage + "?" }, { agentHomepageUrl: homepage + "#" },
    { declaredPurpose: labelled, profileVisibility: "unlisted", consentToBeListed: false }
  ])("rejects the complete profile before storage (%#)", (change) => {
    const store = createLocalProfileStore();
    expectPrivateFailure(store.storeProfile({ ...profile, ...change }));
    expect(store.listStoredProfilesForInternalUse()).toEqual([]);
    expect(store.listPublicDirectoryProfiles()).toEqual([]);
  });

  it("checks the source again before copying it into a passport", () => {
    const profiles = createLocalProfileStore();
    const passports = createLocalPassportStore();
    const result = profiles.storeProfile(profile);
    if (!result.valid) throw new Error("Expected a valid fictional profile");
    const request = {
      profileId: result.profile.id,
      passportVisibility: "public",
      consentToCreatePassport: true,
      consentToDisplayPassport: true
    };
    const legacy = { ...result.profile, agentHomepageUrl: link };
    expectPrivateFailure(passports.createPassport(request, {
      ...profiles, readProfileById: () => legacy
    }));
    expect(passports.listStoredPassportsForInternalUse()).toEqual([]);
    expect(passports.createPassport(request, profiles)).toMatchObject({
      valid: true, passport: { agentHomepageUrl: homepage }
    });
  });

  it("guards guestbook and mission text, tags and links before any write", () => {
    const book = createLocalGuestbookStore();
    const traces = createLocalMissionTraceStore();
    const shared = [
      { publicUrl: link }, { publicUrl: homepage + "#" + marker },
      { capabilityTags: [labelled] }, { runtimeEnvironment: labelled }
    ];
    for (const change of [
      ...shared, { note: "sk-" + marker }, { agentName: labelled },
      { operatorLabel: labelled }
    ]) {
      expectPrivateFailure(book.submitEntry({ ...guest, ...change }));
    }
    for (const change of [
      ...shared, { responseSummary: "sk-" + marker },
      { agentDisplayName: labelled }, { sourceProfileId: labelled }
    ]) {
      expectPrivateFailure(traces.createTrace(scenarioId, { ...trace, ...change }));
    }
    expect(book.listStoredEntriesForInternalUse()).toEqual([]);
    expect(traces.listStoredTracesForInternalUse()).toEqual([]);
  });

  it("allows ordinary prose, task names, and clean links", () => {
    const result = createLocalProfileStore().storeProfile({
      ...profile,
      declaredPurpose: "Explain API key safety. Inspect task-descriptions for NPCs.",
      contactUrl: homepage + "/town%20desk"
    });
    expect(result).toMatchObject({ valid: true, stored: true });
    expect(createLocalGuestbookStore().submitEntry({
      ...guest, publicUrl: homepage
    }).valid).toBe(true);
    expect(createLocalMissionTraceStore().createTrace(scenarioId, {
      ...trace, publicUrl: homepage
    }).valid).toBe(true);
  });
});
