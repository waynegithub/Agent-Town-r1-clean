import { ESLint } from "eslint";
import { expect, it } from "vitest";

// Exercise the actual Next.js presets. A lint run over clean sources alone
// cannot show that the plugins still detect errors after a major upgrade.
it("reports React, import, accessibility, Next.js and TypeScript diagnostics", async () => {
  const source = `
    import { useState } from "react";
    export function Card({ show }: { show: any }) {
      if (show) useState(0);
      return [
        <img src="/town.png" />,
        <span aria-unknown="value" aria-hidden="bad" />,
        <meta aria-hidden="true" />,
        <span role="checkbox" />,
        <span role="button" aria-checked="true" />
      ];
    }
    export default {};
  `;
  const [result] = await new ESLint().lintText(source, {
    filePath: "src/app/example.tsx"
  });

  expect(result.fatalErrorCount).toBe(0);
  const diagnostics = result.messages.map(({ ruleId }) => ruleId);
  expect(diagnostics).toEqual(expect.arrayContaining([
    "react/jsx-key",
    "react-hooks/rules-of-hooks",
    "import/no-anonymous-default-export",
    "jsx-a11y/alt-text",
    "jsx-a11y/aria-props",
    "jsx-a11y/aria-proptypes",
    "jsx-a11y/aria-unsupported-elements",
    "jsx-a11y/role-has-required-aria-props",
    "jsx-a11y/role-supports-aria-props",
    "@next/next/no-img-element",
    "@typescript-eslint/no-explicit-any"
  ]));
}, 20_000);
