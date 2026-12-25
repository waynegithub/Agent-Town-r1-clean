import type { ZodIssue } from "zod";
import {
  AgentPassportCreateRequestSchema,
  AgentVisitorProfileSchema
} from "./schemas";
import { isPublicDirectoryEligible } from "./profile-submission";
import type { LocalProfileStore } from "./profile-store";
import type {
  AgentPassport,
  AgentPassportCreateFailure,
  AgentPassportCreateResult,
  AgentVisitorProfile
} from "./types";

type PassportStoreOptions = {
  generateId?: () => string;
  now?: () => Date;
};

export type LocalPassportStore = {
  createPassport: (
    input: unknown,
    profileStore: LocalProfileStore
  ) => AgentPassportCreateResult;
  readPassportById: (passportId: string) => AgentPassport | undefined;
  listStoredPassportsForInternalUse: () => AgentPassport[];
};

function clonePassport(passport: AgentPassport): AgentPassport {
  return {
    ...passport,
    declaredCapabilities: [...passport.declaredCapabilities]
  };
}

function sanitizeIssue(issue: ZodIssue) {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "passport",
      message: "Request contains unsupported passport fields."
    };
  }

  return {
    path: issue.path.join(".") || "passport",
    message: issue.message
  };
}

function sourceProfileUnavailable(): AgentPassportCreateFailure {
  return {
    valid: false,
    created: false,
    stored: false,
    public: false,
    message:
      "Passport creation requires an existing public-display eligible submitted profile."
  };
}

function createPassportFromProfile(
  profile: AgentVisitorProfile,
  passportId: string,
  createdAt: string
): AgentPassport {
  return {
    passportId,
    sourceProfileId: profile.id,
    agentName: profile.agentName,
    agentHomepageUrl: profile.agentHomepageUrl,
    operatorName: profile.operatorName,
    operatorUrl: profile.operatorUrl,
    contactUrl: profile.contactUrl,
    declaredPurpose: profile.declaredPurpose,
    declaredCapabilities: [...profile.declaredCapabilities],
    modelProvider: profile.modelProvider,
    autonomyLevel: profile.autonomyLevel,
    canReceiveMissions: profile.canReceiveMissions,
    profileSubmittedAt: profile.submittedAt,
    createdAt,
    passportVisibility: "public",
    consentToCreatePassport: true,
    consentToDisplayPassport: true
  };
}

export function createLocalPassportStore(
  options: PassportStoreOptions = {}
): LocalPassportStore {
  const passports = new Map<string, AgentPassport>();
  let nextPassportNumber = 1;

  const generateId =
    options.generateId ??
    (() => `agent-passport-${String(nextPassportNumber++).padStart(4, "0")}`);
  const now = options.now ?? (() => new Date());

  return {
    createPassport(input, profileStore) {
      const parsed = AgentPassportCreateRequestSchema.safeParse(input);

      if (!parsed.success) {
        return {
          valid: false,
          created: false,
          stored: false,
          public: false,
          message: "Passport creation failed validation.",
          errors: parsed.error.issues.map(sanitizeIssue)
        };
      }

      // Revalidate at the copy boundary, including records from an older store.
      const source = AgentVisitorProfileSchema.safeParse(
        profileStore.readProfileById(parsed.data.profileId)
      );

      if (!source.success || !isPublicDirectoryEligible(source.data)) {
        return sourceProfileUnavailable();
      }

      const passport = createPassportFromProfile(
        source.data,
        generateId(),
        now().toISOString()
      );

      passports.set(passport.passportId, clonePassport(passport));

      return {
        valid: true,
        created: true,
        stored: true,
        public: true,
        rejected: false,
        message:
          "Passport created locally after explicit passport creation and public display consent.",
        passport: clonePassport(passport)
      };
    },

    readPassportById(passportId) {
      const passport = passports.get(passportId);
      return passport ? clonePassport(passport) : undefined;
    },

    listStoredPassportsForInternalUse() {
      return Array.from(passports.values()).map(clonePassport);
    }
  };
}
