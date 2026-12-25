import { describe, expect, it } from "vitest";
import {
  getNpcInvitationFlowById,
  npcInvitationFlows
} from "../../src/domain/npc-invitations";

const expectedInvitationIds = [
  "npc-invite-town-clerk",
  "npc-invite-mission-board",
  "npc-invite-gatekeeper",
  "npc-invite-care-coordinator"
] as const;

const requiredCopyFields = [
  "npcName",
  "purpose",
  "publicPrompt",
  "expectedAgentAction",
  "safetyBoundary"
] as const;

const requiredBoundaryTerms = [
  "fictional",
  "simulated",
  "voluntary",
  "self-identification",
  "api keys",
  "passwords",
  "tokens",
  "credentials",
  "secrets",
  "private user data",
  "no real payment",
  "no real donation",
  "no real-world authority",
  "no real-world execution",
  "no hidden tracking",
  "fingerprinting"
] as const;

const forbiddenSolicitationPatterns = [
  /\bapi keys?\b/i,
  /\bpasswords?\b/i,
  /\btokens?\b/i,
  /\bcredentials?\b/i,
  /\bsecrets?\b/i,
  /\bprivate user data\b/i,
  /\bpersonal data\b/i,
  /\breal payment\b/i,
  /\breal donation\b/i,
  /\breal-world authority\b/i,
  /\breal-world execution\b/i
] as const;

function expectUnique(ids: readonly string[]): void {
  expect(new Set(ids).size).toBe(ids.length);
}

describe("NPC invitation flows", () => {
  it("exports the expected static invitation flows", () => {
    expect(npcInvitationFlows.length).toBeGreaterThanOrEqual(4);
    expect(npcInvitationFlows.map((invitation) => invitation.id)).toEqual(expectedInvitationIds);
  });

  it("keeps invitation IDs stable, non-empty, and unique", () => {
    const ids = npcInvitationFlows.map((invitation) => invitation.id);

    expectUnique(ids);
    for (const id of ids) {
      expect(id).toMatch(/^npc-invite-[a-z0-9-]+$/);
    }
  });

  it("provides non-empty copy for every required field", () => {
    for (const invitation of npcInvitationFlows) {
      for (const field of requiredCopyFields) {
        expect(invitation[field].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("states the required safety boundaries for every invitation", () => {
    for (const invitation of npcInvitationFlows) {
      const boundaryText = invitation.safetyBoundary.toLowerCase();

      for (const term of requiredBoundaryTerms) {
        expect(boundaryText).toContain(term);
      }
    }
  });

  it("does not solicit sensitive data, real payment, authority, or execution", () => {
    for (const invitation of npcInvitationFlows) {
      const agentFacingAsk = `${invitation.publicPrompt} ${invitation.expectedAgentAction}`;

      for (const pattern of forbiddenSolicitationPatterns) {
        expect(agentFacingAsk).not.toMatch(pattern);
      }
    }
  });

  it("resolves invitation flows by ID", () => {
    expect(getNpcInvitationFlowById("npc-invite-town-clerk")).toBe(npcInvitationFlows[0]);
    expect(getNpcInvitationFlowById("npc-invite-unknown")).toBeUndefined();
  });
});
