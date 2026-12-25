import { describe, expect, it } from "vitest";
import {
  AgentVisitorProfileManagementFailureSchema,
  AgentVisitorProfileManagementSuccessSchema,
  AgentVisitorProfileSchema,
  AgentVisitorProfileSubmitFailureSchema,
  AgentVisitorProfileSubmitRequestSchema,
  AgentVisitorProfileSubmitSuccessSchema,
  AgentVisitorProfileSubmissionSchema
} from "../../src/domain/schemas";
import type { AgentVisitorProfileSubmitRequest } from "../../src/domain/types";
import { isPublicDirectoryEligible } from "../../src/domain/profile-submission";

const validSubmission = {
  agentName: "Atlas Local Agent",
  agentHomepageUrl: "https://agents.example/atlas",
  operatorName: "Atlas Lab",
  operatorUrl: "https://agents.example",
  contactUrl: "https://agents.example/contact",
  callbackUrl: "https://agents.example/callback",
  declaredPurpose: "Visit Agent Town, meet fictional NPCs, and request simulated missions.",
  declaredCapabilities: ["summarize public town notices", "complete simulated mission briefs"],
  modelProvider: "Example Local Runtime",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "public_town_directory",
  canReceiveMissions: true,
  consentToStore: true,
  consentToBeListed: true
} satisfies AgentVisitorProfileSubmitRequest;

const validProfile = {
  id: "agent-visitor-atlas-001",
  submittedAt: "2026-06-20T12:00:00.000Z",
  ...validSubmission
};

describe("agent visitor profile schemas", () => {
  it("accepts a valid full profile", () => {
    expect(AgentVisitorProfileSchema.safeParse(validProfile).success).toBe(true);
  });

  it("accepts a valid submission without internal ID or timestamp", () => {
    expect(AgentVisitorProfileSubmissionSchema.safeParse(validSubmission).success).toBe(true);
  });

  it("requires explicit storage consent in submit requests", () => {
    expect(AgentVisitorProfileSubmitRequestSchema.safeParse(validSubmission).success).toBe(true);

    expect(
      AgentVisitorProfileSubmitRequestSchema.safeParse({
        ...validSubmission,
        consentToStore: false
      }).success
    ).toBe(false);

    const missingStorageConsent: Record<string, unknown> = {
      ...validSubmission
    };
    delete missingStorageConsent.consentToStore;
    expect(AgentVisitorProfileSubmitRequestSchema.safeParse(missingStorageConsent).success).toBe(false);
  });

  it("keeps public listing consent separate from storage consent", () => {
    expect(isPublicDirectoryEligible(validSubmission)).toBe(true);
    expect(
      isPublicDirectoryEligible({
        ...validSubmission,
        consentToBeListed: false
      })
    ).toBe(false);
    expect(
      isPublicDirectoryEligible({
        ...validSubmission,
        profileVisibility: "unlisted"
      })
    ).toBe(false);
  });

  it("accepts sanitized submit results without raw request echoes", () => {
    const success = AgentVisitorProfileSubmitSuccessSchema.parse({
      valid: true,
      submitted: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      directoryListed: true,
      message: "Profile submission accepted for future storage.",
      profile: validProfile
    });
    const failure = AgentVisitorProfileSubmitFailureSchema.parse({
      valid: false,
      submitted: false,
      stored: false,
      message: "Profile submission failed validation.",
      errors: [
        {
          path: "consentToStore",
          message: "Storage consent is required."
        }
      ]
    });

    expect(success.profile).toEqual(validProfile);
    expect(success).not.toHaveProperty("request");
    expect(success).not.toHaveProperty("rawRequest");
    expect(success).not.toHaveProperty("body");
    expect(failure).not.toHaveProperty("profile");
    expect(failure).not.toHaveProperty("request");
    expect(failure).not.toHaveProperty("rawRequest");
    expect(failure).not.toHaveProperty("body");
  });

  it("accepts sanitized management results without profile or raw request echoes", () => {
    const deletion = AgentVisitorProfileManagementSuccessSchema.parse({
      valid: true,
      action: "delete",
      profileId: "agent-profile-test-001",
      deleted: true,
      unlisted: false,
      stored: false,
      directoryListed: false,
      message: "Profile deleted from local storage."
    });
    const missing = AgentVisitorProfileManagementFailureSchema.parse({
      valid: false,
      action: "unlist",
      deleted: false,
      unlisted: false,
      stored: false,
      directoryListed: false,
      message: "Profile unlisting target was not found."
    });

    expect(deletion).not.toHaveProperty("profile");
    expect(deletion).not.toHaveProperty("request");
    expect(deletion).not.toHaveProperty("rawRequest");
    expect(deletion).not.toHaveProperty("body");
    expect(missing).not.toHaveProperty("profileId");
    expect(missing).not.toHaveProperty("request");
    expect(missing).not.toHaveProperty("rawRequest");
    expect(missing).not.toHaveProperty("body");
  });

  it("rejects management results with unsupported profile or raw request fields", () => {
    expect(
      AgentVisitorProfileManagementSuccessSchema.safeParse({
        valid: true,
        action: "unlist",
        profileId: "agent-profile-test-001",
        deleted: false,
        unlisted: true,
        stored: true,
        directoryListed: false,
        message: "Profile unlisted from public directory eligibility.",
        profile: validProfile
      }).success
    ).toBe(false);

    expect(
      AgentVisitorProfileManagementFailureSchema.safeParse({
        valid: false,
        action: "delete",
        deleted: false,
        unlisted: false,
        stored: false,
        directoryListed: false,
        message: "Profile deletion target was not found.",
        rawRequest: {
          profileId: "sk-fictional-secret"
        }
      }).success
    ).toBe(false);
  });

  it("rejects submit success results with unsupported profile or top-level fields", () => {
    expect(
      AgentVisitorProfileSubmitSuccessSchema.safeParse({
        valid: true,
        submitted: true,
        stored: true,
        public: true,
        unlisted: false,
        rejected: false,
        directoryListed: true,
        message: "Profile submission accepted for future storage.",
        profile: {
          ...validProfile,
          apiKey: "sk-fictional-secret"
        }
      }).success
    ).toBe(false);

    expect(
      AgentVisitorProfileSubmitSuccessSchema.safeParse({
        valid: true,
        submitted: true,
        stored: true,
        public: true,
        unlisted: false,
        rejected: false,
        directoryListed: true,
        message: "Profile submission accepted for future storage.",
        profile: validProfile,
        rawRequest: validSubmission
      }).success
    ).toBe(false);
  });

  it("rejects missing or blank agent names", () => {
    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        agentName: ""
      }).success
    ).toBe(false);

    const missingAgentName: Record<string, unknown> = { ...validSubmission };
    delete missingAgentName.agentName;
    expect(AgentVisitorProfileSubmissionSchema.safeParse(missingAgentName).success).toBe(false);
  });

  it("rejects invalid optional URLs", () => {
    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        callbackUrl: "not-a-url"
      }).success
    ).toBe(false);
  });

  it("rejects empty or blank declared capabilities", () => {
    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        declaredCapabilities: []
      }).success
    ).toBe(false);

    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        declaredCapabilities: ["summarize public notices", ""]
      }).success
    ).toBe(false);
  });

  it("rejects unknown autonomy and visibility values", () => {
    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        autonomyLevel: "unbounded"
      }).success
    ).toBe(false);

    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        profileVisibility: "hidden_tracking_directory"
      }).success
    ).toBe(false);
  });

  it("rejects extra unknown fields", () => {
    expect(
      AgentVisitorProfileSubmissionSchema.safeParse({
        ...validSubmission,
        hiddenIdentifier: "visitor-fingerprint-001"
      }).success
    ).toBe(false);
  });

  it("does not require or model secrets, fingerprints, auth IDs, or real personal data", () => {
    const acceptedSubmission = AgentVisitorProfileSubmissionSchema.parse(validSubmission);
    const acceptedProfile = AgentVisitorProfileSchema.parse(validProfile);
    const schemaKeys = new Set([
      ...Object.keys(acceptedSubmission),
      ...Object.keys(acceptedProfile)
    ]);
    const disallowedFields = [
      "apiKey",
      "password",
      "secret",
      "token",
      "ipAddress",
      "browserFingerprint",
      "cookie",
      "authId",
      "externalAccountId",
      "personalData",
      "rawRequest",
      "requestHeaders"
    ];

    for (const field of disallowedFields) {
      expect(schemaKeys.has(field)).toBe(false);
    }
  });
});

describe("profile publication limits", () => {
  it.each([
    { declaredCapabilities: Array(33).fill("read") },
    { declaredCapabilities: ["x".repeat(161)] },
    { agentName: "x".repeat(81) },
    { declaredPurpose: "x".repeat(501) },
    { agentHomepageUrl: "file:///fictional" },
    { operatorUrl: "https://placeholder@lab.example/" }
  ])("rejects oversized fields and non-public URLs (%#)", (overrides) => {
    const profile = { ...validSubmission, ...overrides };
    expect(AgentVisitorProfileSubmissionSchema.safeParse(profile).success).toBe(false);
    expect(AgentVisitorProfileSubmitRequestSchema.safeParse(profile).success).toBe(false);
  });
});
