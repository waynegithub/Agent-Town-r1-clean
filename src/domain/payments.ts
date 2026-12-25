import { SimulatedPaymentIntentSchema } from "./schemas";
import type { SimulatedPaymentIntent } from "./types";

export type CreateSimulatedPaymentIntentInput = {
  scenarioId: string;
  characterId: string;
  amountCredits: number;
  message: string;
  paymentIntentId?: string;
};

function fallbackPaymentIntentId(input: CreateSimulatedPaymentIntentInput): string {
  return `sim-pay-${input.scenarioId}-${input.characterId}-${input.amountCredits}`;
}

export function createSimulatedPaymentIntent(
  input: CreateSimulatedPaymentIntentInput
): SimulatedPaymentIntent {
  const intent: SimulatedPaymentIntent = {
    paymentIntentId: input.paymentIntentId ?? fallbackPaymentIntentId(input),
    scenarioId: input.scenarioId,
    characterId: input.characterId,
    mode: "simulated",
    status: "requires_human_confirmation",
    amountCredits: input.amountCredits,
    realMoneyTransferred: false,
    message: input.message
  };

  return SimulatedPaymentIntentSchema.parse(intent);
}
