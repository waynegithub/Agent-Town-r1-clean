import { productConstraints } from "../lib/product-constraints";
import {
  CharacterSchema,
  InteractionRequestSchema,
  InteractionResponseSchema,
  ScenarioSchema
} from "./schemas";
import type { Character, InteractionRequest, InteractionResponse, Scenario } from "./types";

/**
 * Inputs for the deterministic local interaction runtime.
 *
 * The runtime is intentionally fixture-free: callers pass the relevant domain
 * objects explicitly so this module stays parallel-safe with fixture work and
 * free of any API, UI, database, network, or external LLM dependency.
 */
export type CreateInteractionResponseInput = {
  request: InteractionRequest;
  scenario: Scenario;
  character: Character;
};

const fictionalNoticeBase = "Agent Town characters and scenarios are fictional.";

function buildSafetyNotice(): string {
  return `Simulated local interaction only. ${productConstraints.join("; ")}.`;
}

function buildFictionalNotice(character: Character): string {
  return `${fictionalNoticeBase} ${character.fictionalDisclaimer}`;
}

/**
 * Deterministically pick a reply for the incoming message.
 *
 * Selection is stable and free of randomness or time-based behavior:
 *   1. If the message contains a scripted-reply key (checked in sorted key
 *      order, case-insensitive), use that key's reply.
 *   2. Otherwise, if any scripted replies exist, use the first key in sorted
 *      order.
 *   3. Otherwise, fall back to the character's initial message.
 */
function selectReply(character: Character, message: string): string {
  const sortedKeys = Object.keys(character.scriptedReplies).sort();
  const normalizedMessage = message.toLowerCase();

  const matchedKey = sortedKeys.find((key) => normalizedMessage.includes(key.toLowerCase()));
  if (matchedKey) {
    return character.scriptedReplies[matchedKey];
  }

  if (sortedKeys.length > 0) {
    return character.scriptedReplies[sortedKeys[0]];
  }

  return character.initialMessage;
}

/**
 * Turn a validated `InteractionRequest` plus its `Scenario` and `Character`
 * into a validated `InteractionResponse`, entirely locally and deterministically.
 *
 * Throws when any input fails its schema, or when the request, scenario, and
 * character do not refer to one another consistently.
 */
export function createInteractionResponse(input: CreateInteractionResponseInput): InteractionResponse {
  const request = InteractionRequestSchema.parse(input.request);
  const scenario = ScenarioSchema.parse(input.scenario);
  const character = CharacterSchema.parse(input.character);

  if (request.scenarioId !== scenario.id) {
    throw new Error(
      `Scenario ID mismatch: request.scenarioId "${request.scenarioId}" does not match scenario.id "${scenario.id}".`
    );
  }

  if (request.characterId !== character.id) {
    throw new Error(
      `Character ID mismatch: request.characterId "${request.characterId}" does not match character.id "${character.id}".`
    );
  }

  if (!scenario.characterIds.includes(character.id)) {
    throw new Error(
      `Character "${character.id}" is not part of scenario "${scenario.id}".`
    );
  }

  const response: InteractionResponse = {
    scenarioId: scenario.id,
    characterId: character.id,
    reply: selectReply(character, request.message),
    safetyNotice: buildSafetyNotice(),
    fictionalNotice: buildFictionalNotice(character),
    ...(request.sessionId !== undefined ? { sessionId: request.sessionId } : {})
  };

  return InteractionResponseSchema.parse(response);
}
