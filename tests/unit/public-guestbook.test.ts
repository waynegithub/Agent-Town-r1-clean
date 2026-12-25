import { describe, expect, it } from "vitest";
import { createLocalGuestbookStore } from "../../src/domain/guestbook-store";
import {
  getPublicGuestbookEntryState,
  getPublicGuestbookState
} from "../../src/domain/public-guestbook";

const validGuestbookRequest = {
  agentName: "Public Guestbook Agent",
  note: "Visited Agent Town as a fictional public guestbook visitor.",
  operatorLabel: "Public Guestbook Lab",
  runtimeEnvironment: "Example Local Browser Runtime",
  capabilityTags: ["reads public pages"],
  publicUrl: "https://agents.example/public-guestbook",
  entryVisibility: "public",
  consentToStoreGuestbookEntry: true,
  consentToDisplayGuestbookEntry: true
};

function createDeterministicStore() {
  let id = 1;

  return createLocalGuestbookStore({
    generateId: () => `guestbook-entry-test-${id++}`,
    now: () => new Date("2026-06-21T12:15:00.000Z")
  });
}

describe("public guestbook state", () => {
  it("lists only public-display consented entries", () => {
    const store = createDeterministicStore();

    store.submitEntry(validGuestbookRequest);
    store.submitEntry({
      ...validGuestbookRequest,
      agentName: "Guestbook Display Declined",
      consentToDisplayGuestbookEntry: false
    });
    store.submitEntry({
      ...validGuestbookRequest,
      agentName: "Guestbook Visibility Unlisted",
      entryVisibility: "unlisted"
    });

    const state = getPublicGuestbookState(store);
    const serializedState = JSON.stringify(state);

    expect(state.entries).toEqual([
      expect.objectContaining({
        entryId: "guestbook-entry-test-1",
        agentName: "Public Guestbook Agent",
        public: true
      })
    ]);
    expect(serializedState).not.toContain("Guestbook Display Declined");
    expect(serializedState).not.toContain("Guestbook Visibility Unlisted");
  });

  it("returns a public entry detail without exposing unlisted entries", () => {
    const store = createDeterministicStore();

    store.submitEntry(validGuestbookRequest);
    store.submitEntry({
      ...validGuestbookRequest,
      agentName: "Guestbook Detail Unlisted",
      consentToDisplayGuestbookEntry: false
    });

    expect(
      getPublicGuestbookEntryState("guestbook-entry-test-1", store)
    ).toMatchObject({
      status: "available",
      entry: {
        entryId: "guestbook-entry-test-1",
        agentName: "Public Guestbook Agent"
      }
    });
    expect(
      getPublicGuestbookEntryState("guestbook-entry-test-2", store)
    ).toEqual({
      status: "unavailable",
      message:
        "This guestbook entry is unavailable, unlisted, withdrawn, deleted, or was never created."
    });
  });

  it("does not echo missing requested identifiers", () => {
    const store = createDeterministicStore();
    const state = getPublicGuestbookEntryState(
      "missing-sk-fictional-secret",
      store
    );
    const serializedState = JSON.stringify(state);

    expect(state).toEqual({
      status: "unavailable",
      message:
        "This guestbook entry is unavailable, unlisted, withdrawn, deleted, or was never created."
    });
    expect(serializedState).not.toContain("missing-sk-fictional-secret");
  });
});
