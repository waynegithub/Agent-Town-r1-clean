import { createLocalGuestbookStore } from "./guestbook-store";
import type { LocalGuestbookStore } from "./guestbook-store";

const globalStore = globalThis as typeof globalThis & {
  __agentTownGuestbookStore?: LocalGuestbookStore;
};

export const publicGuestbookStore =
  globalStore.__agentTownGuestbookStore ?? createLocalGuestbookStore();

globalStore.__agentTownGuestbookStore = publicGuestbookStore;
