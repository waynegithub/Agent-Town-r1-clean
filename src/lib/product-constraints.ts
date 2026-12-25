export const productConstraints = [
  "All characters are fictional",
  "No real donations",
  "No real payments",
  "No real personal data",
  "No external LLM API calls"
] as const;

export type ProductConstraint = (typeof productConstraints)[number];
