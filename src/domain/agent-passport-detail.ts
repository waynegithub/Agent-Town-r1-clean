import { isPublicDirectoryEligible } from "./profile-submission";
import { agentProfileStore } from "./profile-store-instance";
import { agentPassportStore } from "./passport-store-instance";
import type { LocalProfileStore } from "./profile-store";
import type { LocalPassportStore } from "./passport-store";
import type { AgentPassport, AgentVisitorProfile } from "./types";

export type AgentPassportDetailState =
  | {
      status: "available";
      passport: AgentPassport;
      sourceProfile: AgentVisitorProfile;
    }
  | {
      status: "unavailable";
      reason: "missing_or_withdrawn" | "source_profile_unavailable";
      message: string;
    };

export function getAgentPassportDetailState(
  passportId: string,
  passportStore: LocalPassportStore = agentPassportStore,
  profileStore: LocalProfileStore = agentProfileStore
): AgentPassportDetailState {
  const passport = passportStore.readPassportById(passportId);

  if (!passport || passport.passportVisibility !== "public") {
    return {
      status: "unavailable",
      reason: "missing_or_withdrawn",
      message:
        "This agent passport is unavailable, withdrawn, deleted, or was never created."
    };
  }

  const sourceProfile = profileStore.readProfileById(passport.sourceProfileId);

  if (!sourceProfile || !isPublicDirectoryEligible(sourceProfile)) {
    return {
      status: "unavailable",
      reason: "source_profile_unavailable",
      message:
        "This agent passport is not available because its source profile is deleted, withdrawn, unlisted, or no longer public-display eligible."
    };
  }

  return {
    status: "available",
    passport,
    sourceProfile
  };
}
