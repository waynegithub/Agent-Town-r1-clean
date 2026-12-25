import { describe, expect, it } from "vitest";
import { createSimulatedPaymentIntent } from "../../src/domain/payments";
import { SimulatedPaymentIntentSchema } from "../../src/domain/schemas";

const validInput = {
  scenarioId: "scenario-trust-001",
  characterId: "char-ada",
  amountCredits: 10,
  message: "A fictional credit allocation requires human confirmation."
};

describe("createSimulatedPaymentIntent", () => {
  it("returns a valid simulated payment intent with a deterministic fallback ID", () => {
    const intent = createSimulatedPaymentIntent(validInput);

    expect(intent).toEqual({
      paymentIntentId: "sim-pay-scenario-trust-001-char-ada-10",
      scenarioId: "scenario-trust-001",
      characterId: "char-ada",
      mode: "simulated",
      status: "requires_human_confirmation",
      amountCredits: 10,
      realMoneyTransferred: false,
      message: "A fictional credit allocation requires human confirmation."
    });
  });

  it("uses an explicit payment intent ID when provided", () => {
    const intent = createSimulatedPaymentIntent({
      ...validInput,
      paymentIntentId: "sim-pay-explicit-001"
    });

    expect(intent.paymentIntentId).toBe("sim-pay-explicit-001");
  });

  it("returns an intent that validates with SimulatedPaymentIntentSchema", () => {
    const intent = createSimulatedPaymentIntent(validInput);

    expect(SimulatedPaymentIntentSchema.safeParse(intent).success).toBe(true);
  });

  it("fixes the simulated human-confirmation boundary fields", () => {
    const intent = createSimulatedPaymentIntent(validInput);

    expect(intent.mode).toBe("simulated");
    expect(intent.status).toBe("requires_human_confirmation");
    expect(intent.realMoneyTransferred).toBe(false);
  });

  it("rejects invalid credit amounts", () => {
    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        amountCredits: -1
      })
    ).toThrow();

    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        amountCredits: 1.5
      })
    ).toThrow();
  });

  it("rejects empty required text fields", () => {
    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        scenarioId: " "
      })
    ).toThrow();

    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        characterId: ""
      })
    ).toThrow();

    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        message: " "
      })
    ).toThrow();

    expect(() =>
      createSimulatedPaymentIntent({
        ...validInput,
        paymentIntentId: ""
      })
    ).toThrow();
  });

  it("does not let callers force a real-money transfer", () => {
    const intent = createSimulatedPaymentIntent({
      ...validInput,
      realMoneyTransferred: true
    } as Parameters<typeof createSimulatedPaymentIntent>[0] & {
      realMoneyTransferred: true;
    });

    expect(intent.realMoneyTransferred).toBe(false);
    expect(SimulatedPaymentIntentSchema.safeParse(intent).success).toBe(true);
  });
});
