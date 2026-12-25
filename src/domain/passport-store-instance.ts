import { createLocalPassportStore } from "./passport-store";
import type { LocalPassportStore } from "./passport-store";

const globalStore = globalThis as typeof globalThis & {
  __agentTownPassportStore?: LocalPassportStore;
};

export const agentPassportStore =
  globalStore.__agentTownPassportStore ?? createLocalPassportStore();

globalStore.__agentTownPassportStore = agentPassportStore;
