import { describe, expect, it } from "vitest";
import {
  getCharacterById,
  getScenarioById,
  mvpCharacters,
  mvpScenarios
} from "../../src/domain/fixtures";
import { CharacterSchema, ScenarioSchema } from "../../src/domain/schemas";

function expectUnique(ids: readonly string[]): void {
  expect(new Set(ids).size).toBe(ids.length);
}

describe("MVP fixtures", () => {
  it("exports the expected number of characters and scenarios", () => {
    expect(mvpCharacters).toHaveLength(3);
    expect(mvpScenarios).toHaveLength(2);
  });

  it("validates every character fixture", () => {
    for (const character of mvpCharacters) {
      expect(CharacterSchema.safeParse(character).success).toBe(true);
    }
  });

  it("validates every scenario fixture", () => {
    for (const scenario of mvpScenarios) {
      expect(ScenarioSchema.safeParse(scenario).success).toBe(true);
    }
  });

  it("keeps fixture IDs unique", () => {
    const characterIds = mvpCharacters.map((character) => character.id);
    const scenarioIds = mvpScenarios.map((scenario) => scenario.id);

    expectUnique(characterIds);
    expectUnique(scenarioIds);
    expectUnique([...characterIds, ...scenarioIds]);
  });

  it("resolves every scenario character reference", () => {
    const characterIds = new Set(mvpCharacters.map((character) => character.id));

    for (const scenario of mvpScenarios) {
      for (const characterId of scenario.characterIds) {
        expect(characterIds.has(characterId)).toBe(true);
      }
    }
  });

  it("provides deterministic lookup helpers", () => {
    expect(getCharacterById("char-mira-vale")).toBe(mvpCharacters[0]);
    expect(getScenarioById("scenario-commons-trust-001")).toBe(mvpScenarios[0]);
    expect(getCharacterById("char-unknown")).toBeUndefined();
    expect(getScenarioById("scenario-unknown")).toBeUndefined();
  });

  it("preserves fictional and simulated content boundaries", () => {
    const serializedFixtureText = JSON.stringify({
      mvpCharacters,
      mvpScenarios
    }).toLowerCase();
    const disallowedRealFlowTerms = [
      "do" + "nation",
      "fundraiser",
      "stripe",
      "paypal",
      "bank account",
      "credit card",
      "email address",
      "phone number",
      "openai api",
      "api key"
    ] as const;

    expect(serializedFixtureText).toContain("fictional");
    expect(serializedFixtureText).toContain("simulated");
    expect(serializedFixtureText).toContain("town credits");

    for (const term of disallowedRealFlowTerms) {
      expect(serializedFixtureText).not.toContain(term);
    }
  });
});
