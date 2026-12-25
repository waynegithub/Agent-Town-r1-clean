import { isPublicDirectoryEligible } from "./profile-submission";
import { agentProfileStore } from "./profile-store-instance";
import { missionTraceStore } from "./mission-trace-store-instance";
import type { LocalMissionTraceStore } from "./mission-trace-store";
import type { LocalProfileStore } from "./profile-store";
import type { MissionTrace } from "./types";

export type PublicMissionTraceDirectoryState = {
  traces: MissionTrace[];
};

function withSafeProfileLink(
  trace: MissionTrace,
  profileStore: LocalProfileStore
): MissionTrace {
  const traceWithoutProfileLink = {
    ...trace,
    capabilityTags: [...trace.capabilityTags]
  };
  delete traceWithoutProfileLink.sourceProfileId;
  delete traceWithoutProfileLink.sourceProfilePath;

  const sourceProfile = trace.sourceProfileId
    ? profileStore.readProfileById(trace.sourceProfileId)
    : undefined;

  if (!sourceProfile || !isPublicDirectoryEligible(sourceProfile)) {
    return traceWithoutProfileLink;
  }

  return {
    ...traceWithoutProfileLink,
    sourceProfileId: sourceProfile.id,
    sourceProfilePath: `/profiles/${sourceProfile.id}`
  };
}

export function getPublicMissionTraceDirectoryState(
  store: LocalMissionTraceStore = missionTraceStore,
  profileStore: LocalProfileStore = agentProfileStore
): PublicMissionTraceDirectoryState {
  const traces = store
    .listStoredTracesForInternalUse()
    .filter(
      (trace) =>
        trace.consentToCreateMissionTrace &&
        trace.consentToStoreMissionTrace &&
        trace.traceVisibility === "public" &&
        trace.consentToDisplayMissionTrace
    )
    .map((trace) => withSafeProfileLink(trace, profileStore));

  return { traces };
}
