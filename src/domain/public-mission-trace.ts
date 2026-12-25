import { missionTraceStore } from "./mission-trace-store-instance";
import { agentProfileStore } from "./profile-store-instance";
import { isPublicDirectoryEligible } from "./profile-submission";
import type { LocalMissionTraceStore } from "./mission-trace-store";
import type { LocalProfileStore } from "./profile-store";
import type { MissionTrace } from "./types";

export type PublicMissionTraceState =
  | {
      status: "available";
      trace: MissionTrace;
    }
  | {
      status: "unavailable";
      message: string;
    };

export function getPublicMissionTraceState(
  traceId: string,
  store: LocalMissionTraceStore = missionTraceStore,
  profileStore: LocalProfileStore = agentProfileStore
): PublicMissionTraceState {
  const trace = store.readTraceById(traceId);

  if (!trace) {
    return {
      status: "unavailable",
      message:
        "This mission trace is unavailable, unlisted, withdrawn, deleted, or was never created."
    };
  }

  const traceWithoutProfileLink = { ...trace };
  delete traceWithoutProfileLink.sourceProfileId;
  delete traceWithoutProfileLink.sourceProfilePath;

  const sourceProfile = trace.sourceProfileId
    ? profileStore.readProfileById(trace.sourceProfileId)
    : undefined;
  const safeProfileLink =
    sourceProfile && isPublicDirectoryEligible(sourceProfile)
      ? {
          sourceProfileId: sourceProfile.id,
          sourceProfilePath: `/profiles/${sourceProfile.id}`
        }
      : {};

  return {
    status: "available",
    trace: {
      ...traceWithoutProfileLink,
      ...safeProfileLink
    }
  };
}
