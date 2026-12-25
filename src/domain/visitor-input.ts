// Shared by browser previews and the server. Reject the whole input rather
// than rewriting a visitor's text or returning a matched substring.
export const visitorSafetyMessage =
  "Remove credentials, link parameters and fragments. Use fictional data only.";

const credentialPatterns = [
  // Labelled values, including JSON, environment assignments and auth headers.
  /(?:api[ _-]?key|access[ _-]?key(?:[ _-]?id)?|(?:access|refresh|auth|id)[ _-]?token|token|password|secret|authorization|密钥|令牌|密码)["']?\s*[:=]\s*\S/i,
  /\bbearer\s+[\w.+/=-]{8,}/i,
  /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/,
  // Common standalone token formats. Never depend on a live key check.
  /\b(?:sk-|[rs]k_(?:live|test)_|gh[pousr]_|github[_-]pat_|glpat-|xox[baprs]-|hf_|npm_)[a-z0-9_-]{12,}/i,
  /(?:AIza[\w-]{30,}|(?:AKIA|ASIA)[A-Z0-9]{16}|eyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,})/,
  // A URL pasted into prose must follow the same rules as a link field.
  /https?:\/\/[^\s<>"']*[?#]/i,
  /https?:\/\/[^\s/<>"']+@/i
];

function inspectionText(value: string): string {
  // Inspect common pasted URL encodings without changing the stored text.
  let text = value.normalize("NFKC").replace(/\p{Cf}/gu, "");
  for (let pass = 0; pass < 2 && text.includes("%"); pass++) {
    text = text.replace(/%([0-7][0-9a-f])/gi, (_, hex: string) =>
      String.fromCharCode(Number.parseInt(hex, 16))
    );
  }
  return text;
}

export function containsSensitiveContent(value: string): boolean {
  // Bound normalization even before other field-size checks have run.
  if (value.length > 4000) return true;
  const text = inspectionText(value);
  return credentialPatterns.some((pattern) => pattern.test(text));
}

export function hasUnsafeLinkParts(value: string): boolean {
  if (value.length > 2048) return true;
  const url = URL.parse(value);
  const text = inspectionText(value);
  return (
    Boolean(url?.username || url?.password) ||
    /[?#]/.test(text) ||
    credentialPatterns.some((pattern) => pattern.test(text))
  );
}
