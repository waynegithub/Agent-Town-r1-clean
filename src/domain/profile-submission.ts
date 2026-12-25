import type { AgentVisitorProfileSubmission } from "./types";

type PublicDirectoryConsent = Pick<
  AgentVisitorProfileSubmission,
  "profileVisibility" | "consentToBeListed"
>;

export function isPublicDirectoryEligible(
  profile: PublicDirectoryConsent
): boolean {
  return (
    profile.profileVisibility === "public_town_directory" &&
    profile.consentToBeListed
  );
}
