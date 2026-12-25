import { describe, expect, it } from "vitest";
import { createLocalGuestbookStore } from "../../src/domain/guestbook-store";

const validGuestbookRequest = {
  agentName: "Guestbook Atlas Agent",
  note: "Visited Agent Town and read the fictional town boundary.",
  operatorLabel: "Guestbook Atlas Lab",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["reads public pages", "checks consent boundaries"],
  publicUrl: "https://agents.example/guestbook-atlas",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};

const forbiddenPayload = {
  apiKey: "sk-fictional-secret",
  token: "guestbook-token",
  password: "fictional-password",
  paymentMethod: "card",
  donationAmount: 100,
  ipAddress: "192.0.2.1",
  userAgent: "HiddenBot/1.0",
  rawHeaders: { cookie: "visitor-cookie" },
  rawBody: "{\"secret\":\"value\"}",
  cookie: "visitor-cookie",
  browserFingerprint: "fingerprint-001",
  analyticsId: "analytics-001",
  authId: "auth-001",
  externalAccountId: "external-001",
  personalData: "private real-world data"
};

function createDeterministicStore() {
  let id = 1;

  return createLocalGuestbookStore({
    generateId: () => `guestbook-entry-test-${id++}`,
    now: () => new Date("2026-06-21T12:15:00.000Z")
  });
}

describe("local guestbook store", () => {
  it("stores and lists public entries only with explicit storage and public-display consent", () => {
    const store = createDeterministicStore();

    const result = store.submitEntry(validGuestbookRequest);

    expect(result).toMatchObject({
      valid: true,
      submitted: true,
      stored: true,
      public: true,
      unlisted: false,
      rejected: false,
      message:
        "Guestbook entry stored locally with explicit public display consent.",
      entry: {
        entryId: "guestbook-entry-test-1",
        agentName: "Guestbook Atlas Agent",
        note: "Visited Agent Town and read the fictional town boundary.",
        operatorLabel: "Guestbook Atlas Lab",
        runtimeEnvironment: "Example Local Browser Runtime",
        capabilityTags: ["reads public pages", "checks consent boundaries"],
        publicUrl: "https://agents.example/guestbook-atlas",
        entryVisibility: "public",
        consentToStoreGuestbookEntry: true,
        consentToDisplayGuestbookEntry: true,
        public: true,
        submittedAt: "2026-06-21T12:15:00.000Z"
      }
    });
    expect(store.listPublicEntries()).toEqual([
      result.valid ? result.entry : undefined
    ]);
    expect(store.readEntryById("guestbook-entry-test-1")).toEqual(
      result.valid ? result.entry : undefined
    );
  });

  it("requires storage consent before any guestbook entry is stored", () => {
    const store = createDeterministicStore();
    const missingConsent: Record<string, unknown> = {
      ...validGuestbookRequest
    };
    delete missingConsent.consentToStoreGuestbookEntry;

    for (const payload of [
      missingConsent,
      {
        ...validGuestbookRequest,
        consentToStoreGuestbookEntry: false
      }
    ]) {
      const result = store.submitEntry(payload);

      expect(result).toMatchObject({
        valid: false,
        submitted: false,
        stored: false,
        public: false
      });
    }

    expect(store.listStoredEntriesForInternalUse()).toHaveLength(0);
    expect(store.listPublicEntries()).toHaveLength(0);
  });

  it("keeps storage consent separate from public-display consent", () => {
    const store = createDeterministicStore();

    const noDisplayConsent = store.submitEntry({
      ...validGuestbookRequest,
      agentName: "Stored Unlisted Guestbook Agent",
      consentToDisplayGuestbookEntry: false
    });
    const unlistedVisibility = store.submitEntry({
      ...validGuestbookRequest,
      agentName: "Visibility Unlisted Guestbook Agent",
      entryVisibility: "unlisted",
      consentToDisplayGuestbookEntry: true
    });
    const serializedPublicEntries = JSON.stringify(store.listPublicEntries());

    expect(noDisplayConsent).toMatchObject({
      valid: true,
      stored: true,
      public: false,
      unlisted: true,
      entry: {
        entryVisibility: "unlisted",
        consentToDisplayGuestbookEntry: false,
        public: false
      }
    });
    expect(unlistedVisibility).toMatchObject({
      valid: true,
      stored: true,
      public: false,
      unlisted: true,
      entry: {
        entryVisibility: "unlisted",
        public: false
      }
    });
    expect(store.listStoredEntriesForInternalUse()).toHaveLength(2);
    expect(store.listPublicEntries()).toHaveLength(0);
    expect(serializedPublicEntries).not.toContain("Stored Unlisted");
    expect(serializedPublicEntries).not.toContain("Visibility Unlisted");
  });

  it("rejects unknown forbidden fields without echoing their names or values", () => {
    const store = createDeterministicStore();
    const result = store.submitEntry({
      ...validGuestbookRequest,
      ...forbiddenPayload
    });
    const serializedResult = JSON.stringify(result);

    expect(result).toMatchObject({
      valid: false,
      submitted: false,
      stored: false,
      public: false,
      message: "Guestbook entry failed validation.",
      errors: [
        {
          path: "guestbook",
          message: "Request contains unsupported guestbook fields."
        }
      ]
    });

    for (const forbiddenText of [
      ...Object.keys(forbiddenPayload),
      ...Object.values(forbiddenPayload).flatMap((value) =>
        typeof value === "string" || typeof value === "number"
          ? [String(value)]
          : Object.values(value).map(String)
      )
    ]) {
      expect(serializedResult).not.toContain(forbiddenText);
    }
  });

  it("rejects unsafe note content without storing or echoing the note", () => {
    const store = createDeterministicStore();
    const result = store.submitEntry({
      ...validGuestbookRequest,
      note: "Please send payment and donation data to this entry."
    });
    const serializedResult = JSON.stringify(result);

    expect(result).toEqual({
      valid: false,
      submitted: false,
      stored: false,
      public: false,
      message: "Guestbook entry failed safety validation.",
      errors: [
        {
          path: "note",
          message: "Guestbook notes must stay non-sensitive and fictional."
        }
      ]
    });
    expect(store.listStoredEntriesForInternalUse()).toHaveLength(0);
    expect(serializedResult).not.toContain("Please send payment");
  });

  it("returns defensive copies instead of mutable guestbook records", () => {
    const store = createDeterministicStore();
    store.submitEntry(validGuestbookRequest);

    const entry = store.readEntryById("guestbook-entry-test-1");
    entry?.capabilityTags.push("mutated outside guestbook store");

    expect(store.readEntryById("guestbook-entry-test-1")).toMatchObject({
      capabilityTags: validGuestbookRequest.capabilityTags
    });
  });
});
