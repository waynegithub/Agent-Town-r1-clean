import { createLocalProfileStore } from "./profile-store";
import type { LocalProfileStore } from "./profile-store";

const globalStore = globalThis as typeof globalThis & {
  __agentTownProfileStore?: LocalProfileStore;
};

export const agentProfileStore =
  globalStore.__agentTownProfileStore ?? createLocalProfileStore();

globalStore.__agentTownProfileStore = agentProfileStore;
