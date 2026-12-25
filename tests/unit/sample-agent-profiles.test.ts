import { describe, expect, it } from "vitest";
import {
  publicSampleAgentProfiles,
  sampleAgentProfiles
} from "../../src/domain/sample-agent-profiles";
import { AgentVisitorProfileSchema } from "../../src/domain/schemas";

const forbiddenFields = [
  "apiKey",
  "password",
  "secret",
  "token",
  "ipAddress",
  "browserFingerprint",
  "cookie",
  "authId",
  "externalAccountId",
  "payment",
  "donation",
  "personalData"
] as const;

describe("sample agent profiles", () => {
  it("validates every static sample profile against the domain schema", () => {
    expect(sampleAgentProfiles).toHaveLength(4);

    for (const profile of sampleAgentProfiles) {
      expect(AgentVisitorProfileSchema.safeParse(profile).success).toBe(true);
    }
  });

  it("uses only fictional placeholder names, urls, operators, purposes, and timestamps", () => {
    for (const profile of sampleAgentProfiles) {
      expect(profile.agentName).toMatch(/^Fictional /);
      expect(profile.operatorName).toMatch(/^(Example|Fictional) /);
      expect(profile.declaredPurpose).toMatch(/fictional|Agent Town/i);
      expect(profile.submittedAt).toMatch(/^2026-06-20T10:/);

      for (const url of [
        profile.agentHomepageUrl,
        profile.operatorUrl,
        profile.contactUrl
      ]) {
        expect(url).toBeDefined();
        expect(new URL(url ?? "").hostname).toMatch(/\.example$/);
      }
    }
  });

  it("publishes only profiles with public visibility and listing consent", () => {
    expect(publicSampleAgentProfiles).toHaveLength(3);
    expect(
      publicSampleAgentProfiles.every(
        (profile) =>
          profile.consentToStore &&
          profile.profileVisibility === "public_town_directory" &&
          profile.consentToBeListed
      )
    ).toBe(true);
    expect(
      publicSampleAgentProfiles.some(
        (profile) => profile.id === "sample-agent-fictional-unlisted"
      )
    ).toBe(false);
  });

  it("does not include forbidden profile fields", () => {
    for (const profile of sampleAgentProfiles) {
      const profileKeys = new Set(Object.keys(profile));

      for (const field of forbiddenFields) {
        expect(profileKeys.has(field)).toBe(false);
      }
    }
  });
});
