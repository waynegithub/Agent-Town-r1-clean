import { publicGuestbookStore } from "./guestbook-store-instance";
import type { LocalGuestbookStore } from "./guestbook-store";
import type { PublicGuestbookEntry } from "./types";

export type PublicGuestbookState = {
  entries: PublicGuestbookEntry[];
};

export type PublicGuestbookEntryState =
  | {
      status: "available";
      entry: PublicGuestbookEntry;
    }
  | {
      status: "unavailable";
      message: string;
    };

export function getPublicGuestbookState(
  store: LocalGuestbookStore = publicGuestbookStore
): PublicGuestbookState {
  return {
    entries: store.listPublicEntries()
  };
}

export function getPublicGuestbookEntryState(
  entryId: string,
  store: LocalGuestbookStore = publicGuestbookStore
): PublicGuestbookEntryState {
  const entry = store.readEntryById(entryId);

  if (!entry) {
    return {
      status: "unavailable",
      message:
        "This guestbook entry is unavailable, unlisted, withdrawn, deleted, or was never created."
    };
  }

  return {
    status: "available",
    entry
  };
}
