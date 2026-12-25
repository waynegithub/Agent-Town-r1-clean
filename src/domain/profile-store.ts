import type { ZodIssue } from "zod";
import { AgentVisitorProfileSubmitRequestSchema } from "./schemas";
import { isPublicDirectoryEligible } from "./profile-submission";
import type {
  AgentVisitorProfile,
  AgentVisitorProfileManagementAction,
  AgentVisitorProfileManagementResult,
  AgentVisitorProfileSubmitResult
} from "./types";

type ProfileStoreOptions = {
  generateId?: () => string;
  now?: () => Date;
};

export type LocalProfileStore = {
  storeProfile: (input: unknown) => AgentVisitorProfileSubmitResult;
  readProfileById: (id: string) => AgentVisitorProfile | undefined;
  listPublicDirectoryProfiles: () => AgentVisitorProfile[];
  listStoredProfilesForInternalUse: () => AgentVisitorProfile[];
  deleteProfileById: (id: string) => boolean;
  unlistProfileById: (id: string) => AgentVisitorProfile | undefined;
  deleteStoredProfileById: (id: string) => AgentVisitorProfileManagementResult;
  unlistStoredProfileById: (id: string) => AgentVisitorProfileManagementResult;
};

function cloneProfile(profile: AgentVisitorProfile): AgentVisitorProfile {
  return {
    ...profile,
    declaredCapabilities: [...profile.declaredCapabilities]
  };
}

function sanitizeIssue(issue: ZodIssue) {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "profile",
      message: "Request contains unsupported profile fields."
    };
  }

  return {
    path: issue.path.join(".") || "profile",
    message: issue.message
  };
}

function missingProfileResult(
  action: AgentVisitorProfileManagementAction
): AgentVisitorProfileManagementResult {
  return {
    valid: false,
    action,
    deleted: false,
    unlisted: false,
    stored: false,
    directoryListed: false,
    message:
      action === "delete"
        ? "Profile deletion target was not found."
        : "Profile unlisting target was not found."
  };
}

export function createLocalProfileStore(
  options: ProfileStoreOptions = {}
): LocalProfileStore {
  const profiles = new Map<string, AgentVisitorProfile>();
  let nextProfileNumber = 1;

  const generateId =
    options.generateId ??
    (() => `agent-profile-${String(nextProfileNumber++).padStart(4, "0")}`);
  const now = options.now ?? (() => new Date());

  function readProfileById(id: string): AgentVisitorProfile | undefined {
    const profile = profiles.get(id);
    return profile ? cloneProfile(profile) : undefined;
  }

  return {
    storeProfile(input) {
      const parsed = AgentVisitorProfileSubmitRequestSchema.safeParse(input);

      if (!parsed.success) {
        return {
          valid: false,
          submitted: false,
          stored: false,
          message: "Profile submission failed validation.",
          errors: parsed.error.issues.map(sanitizeIssue)
        };
      }

      const profile: AgentVisitorProfile = {
        ...parsed.data,
        id: generateId(),
        submittedAt: now().toISOString()
      };

      profiles.set(profile.id, cloneProfile(profile));

      const directoryListed = isPublicDirectoryEligible(profile);

      return {
        valid: true,
        submitted: true,
        stored: true,
        public: directoryListed,
        unlisted: !directoryListed,
        rejected: false,
        directoryListed,
        message: "Profile stored locally after explicit storage consent.",
        profile: cloneProfile(profile)
      };
    },

    readProfileById,

    listPublicDirectoryProfiles() {
      return Array.from(profiles.values())
        .filter((profile) => isPublicDirectoryEligible(profile))
        .map(cloneProfile);
    },

    listStoredProfilesForInternalUse() {
      return Array.from(profiles.values()).map(cloneProfile);
    },

    deleteProfileById(id) {
      return profiles.delete(id);
    },

    unlistProfileById(id) {
      const profile = profiles.get(id);

      if (!profile) {
        return undefined;
      }

      const unlistedProfile: AgentVisitorProfile = {
        ...profile,
        profileVisibility: "unlisted",
        consentToBeListed: false
      };

      profiles.set(id, cloneProfile(unlistedProfile));
      return cloneProfile(unlistedProfile);
    },

    deleteStoredProfileById(id) {
      const profile = readProfileById(id);

      if (!profile) {
        return missingProfileResult("delete");
      }

      profiles.delete(id);

      return {
        valid: true,
        action: "delete",
        profileId: profile.id,
        deleted: true,
        unlisted: false,
        stored: false,
        directoryListed: false,
        message: "Profile deleted from local storage."
      };
    },

    unlistStoredProfileById(id) {
      const profile = profiles.get(id);

      if (!profile) {
        return missingProfileResult("unlist");
      }

      const unlistedProfile: AgentVisitorProfile = {
        ...profile,
        profileVisibility: "unlisted",
        consentToBeListed: false
      };

      profiles.set(id, cloneProfile(unlistedProfile));

      return {
        valid: true,
        action: "unlist",
        profileId: unlistedProfile.id,
        deleted: false,
        unlisted: true,
        stored: true,
        directoryListed: false,
        message: "Profile unlisted from public directory eligibility."
      };
    }
  };
}
