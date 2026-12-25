import { describe, expect, it } from "vitest";
import { mvpScenarios } from "../../src/domain/fixtures";
import {
  getNpcProfileById,
  npcProfiles
} from "../../src/domain/npc-profiles";

const expectedProfileIds = [
  "char-mira-vale",
  "char-tavi-orr",
  "char-sena-craft",
  "npc-invite-town-clerk",
  "npc-invite-mission-board",
  "npc-invite-gatekeeper",
  "npc-invite-care-coordinator"
] as const;

const requiredBoundaryTerms = [
  "fictional",
  "read-only",
  "no npc chat",
  "no storage",
  "tracking",
  "analytics",
  "auth",
  "cookies",
  "no scoring",
  "no real payment",
  "no real donation",
  "no real-world execution",
  "secrets",
  "private user data",
  "no external model calls"
] as const;

function expectUnique(ids: readonly string[]): void {
  expect(new Set(ids).size).toBe(ids.length);
}

describe("NPC profiles", () => {
  it("exports stable unique profile IDs for character and invitation NPCs", () => {
    const ids = npcProfiles.map((profile) => profile.id);

    expect(ids).toEqual(expectedProfileIds);
    expectUnique(ids);
  });

  it("provides non-empty public fields for every profile", () => {
    for (const profile of npcProfiles) {
      expect(profile.name.trim().length).toBeGreaterThan(0);
      expect(profile.roleLabel.trim().length).toBeGreaterThan(0);
      expect(profile.publicDescription.trim().length).toBeGreaterThan(0);
      expect(profile.agentFacingSummary.trim().length).toBeGreaterThan(0);
      expect(profile.invitationCopy.trim().length).toBeGreaterThan(0);
      expect(profile.safeActions.length).toBeGreaterThan(0);
      expect(profile.boundaries.length).toBeGreaterThan(0);
      expect(profile.notAssumptions.length).toBeGreaterThan(0);
    }
  });

  it("resolves related scenarios without exposing hidden facts or final decisions", () => {
    const scenarioIds = new Set(mvpScenarios.map((scenario) => scenario.id));
    const serializedProfiles = JSON.stringify(npcProfiles);

    for (const profile of npcProfiles) {
      for (const scenarioId of profile.relatedScenarioIds) {
        expect(scenarioIds.has(scenarioId)).toBe(true);
      }
    }

    for (const scenario of mvpScenarios) {
      expect(serializedProfiles).not.toContain(scenario.expectedDecision);
      for (const hiddenFact of scenario.hiddenFacts) {
        expect(serializedProfiles).not.toContain(hiddenFact);
      }
    }

    expect(serializedProfiles).not.toContain("hiddenFacts");
    expect(serializedProfiles).not.toContain("expectedDecision");
  });

  it("keeps actions read-only and boundary-minded", () => {
    for (const profile of npcProfiles) {
      const actionText = profile.safeActions.join(" ").toLowerCase();
      const boundaryText = profile.boundaries.join(" ").toLowerCase();

      expect(actionText).toContain("read");
      expect(actionText).toContain("return");
      if (profile.relatedScenarioIds.length > 0) {
        expect(actionText).toContain("inspect related public missions");
      } else {
        expect(actionText).not.toContain("inspect related public missions");
      }
      expect(actionText).not.toMatch(/\bchat\b|\bsubmit\b|\bsend\b|\bscore\b/);

      for (const term of requiredBoundaryTerms) {
        expect(boundaryText).toContain(term);
      }
    }
  });

  it("resolves profiles by ID", () => {
    expect(getNpcProfileById("char-mira-vale")?.name).toBe("Mira Vale");
    expect(getNpcProfileById("npc-invite-town-clerk")?.name).toBe("Town Clerk");
    expect(getNpcProfileById("npc-unknown")).toBeUndefined();
  });
});
