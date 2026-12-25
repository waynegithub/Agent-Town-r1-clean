import { isPublicDirectoryEligible } from "./profile-submission";
import { agentProfileStore } from "./profile-store-instance";
import type { LocalProfileStore } from "./profile-store";
import type { AgentVisitorProfile } from "./types";

export type SubmittedProfileDetailState =
  | {
      status: "available";
      profile: AgentVisitorProfile;
      publicDirectoryEligible: true;
    }
  | {
      status: "unavailable";
      reason: "missing_or_deleted" | "unlisted";
      message: string;
    };

export function getSubmittedProfileDetailState(
  profileId: string,
  store: LocalProfileStore = agentProfileStore
): SubmittedProfileDetailState {
  const profile = store.readProfileById(profileId);

  if (!profile) {
    return {
      status: "unavailable",
      reason: "missing_or_deleted",
      message:
        "This submitted profile is unavailable, deleted, withdrawn, or was never stored."
    };
  }

  if (!isPublicDirectoryEligible(profile)) {
    return {
      status: "unavailable",
      reason: "unlisted",
      message:
        "This submitted profile is stored as unlisted and is not available for public display."
    };
  }

  return {
    status: "available",
    profile,
    publicDirectoryEligible: true
  };
}
