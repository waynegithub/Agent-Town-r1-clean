import { agentProfileStore } from "./profile-store-instance";
import type { LocalProfileStore } from "./profile-store";
import type { AgentVisitorProfile } from "./types";

export type SubmittedProfileDirectoryState = {
  profiles: AgentVisitorProfile[];
};

export function getSubmittedProfileDirectoryState(
  store: LocalProfileStore = agentProfileStore
): SubmittedProfileDirectoryState {
  return {
    profiles: store.listPublicDirectoryProfiles()
  };
}
