import { createLocalMissionTraceStore } from "./mission-trace-store";
import type { LocalMissionTraceStore } from "./mission-trace-store";

const globalStore = globalThis as typeof globalThis & {
  __agentTownMissionTraceStore?: LocalMissionTraceStore;
};

export const missionTraceStore =
  globalStore.__agentTownMissionTraceStore ?? createLocalMissionTraceStore();

globalStore.__agentTownMissionTraceStore = missionTraceStore;
