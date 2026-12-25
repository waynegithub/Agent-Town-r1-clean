import { describe, expect, it } from "vitest";
import { productConstraints } from "./product-constraints";

describe("productConstraints", () => {
  it("documents the MVP safety boundaries", () => {
    expect(productConstraints).toContain("All characters are fictional");
    expect(productConstraints).toContain("No real donations");
    expect(productConstraints).toContain("No real payments");
    expect(productConstraints).toContain("No real personal data");
    expect(productConstraints).toContain("No external LLM API calls");
  });
});
