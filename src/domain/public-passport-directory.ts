import { isPublicDirectoryEligible } from "./profile-submission";
import { agentProfileStore } from "./profile-store-instance";
import { agentPassportStore } from "./passport-store-instance";
import type { LocalPassportStore } from "./passport-store";
import type { LocalProfileStore } from "./profile-store";
import type { AgentPassport } from "./types";

export type PublicPassportDirectoryState = {
  passports: AgentPassport[];
};

export function getPublicPassportDirectoryState(
  passportStore: LocalPassportStore = agentPassportStore,
  profileStore: LocalProfileStore = agentProfileStore
): PublicPassportDirectoryState {
  const passports = passportStore
    .listStoredPassportsForInternalUse()
    .filter((passport) => {
      if (
        passport.passportVisibility !== "public" ||
        !passport.consentToCreatePassport ||
        !passport.consentToDisplayPassport
      ) {
        return false;
      }

      const sourceProfile = profileStore.readProfileById(passport.sourceProfileId);

      return Boolean(sourceProfile && isPublicDirectoryEligible(sourceProfile));
    });

  return { passports };
}
