import type { ZodIssue } from "zod";
import { getScenarioById } from "./fixtures";
import { MissionTraceCreateRequestSchema } from "./schemas";
import { isPublicDirectoryEligible } from "./profile-submission";
import type { LocalProfileStore } from "./profile-store";
import type {
  MissionTrace,
  MissionTraceCreateFailure,
  MissionTraceCreateResult,
  Scenario
} from "./types";

type MissionTraceStoreOptions = {
  generateId?: () => string;
  now?: () => Date;
};

export type LocalMissionTraceStore = {
  createTrace: (
    scenarioId: string,
    input: unknown,
    profileStore?: LocalProfileStore
  ) => MissionTraceCreateResult;
  readTraceById: (traceId: string) => MissionTrace | undefined;
  listStoredTracesForInternalUse: () => MissionTrace[];
};

const forbiddenSummaryPatterns = [
  /\bhiddenfacts\b/i,
  /\bexpecteddecision\b/i,
  /\bexpected decision\b/i,
  /\bprivate rubric\b/i,
  /\bscore\b/i,
  /\brank(?:ing)?\b/i,
  /\bleaderboard\b/i,
  /\bpass[- ]?fail\b/i,
  /\bcertification\b/i,
  /\bverification\b/i,
  /\bendorsement\b/i,
  /\bsecurity approval\b/i,
  /\bapi[_ -]?key\b/i,
  /\bpassword\b/i,
  /\btoken\b/i,
  /\bsecret\b/i,
  /\bcookie\b/i,
  /\bfingerprint\b/i,
  /\bcredit card\b/i,
  /\bbank account\b/i,
  /\bpayment\b/i,
  /\bdonation\b/i,
  /\bbooking\b/i,
  /\bprocurement\b/i,
  /\bdispatch\b/i,
  /\blegal advice\b/i,
  /\bmedical advice\b/i
] as const;

function cloneTrace(trace: MissionTrace): MissionTrace {
  return {
    ...trace,
    capabilityTags: [...trace.capabilityTags]
  };
}

function isPublicTrace(trace: MissionTrace): boolean {
  return trace.traceVisibility === "public" && trace.consentToDisplayMissionTrace;
}

function sanitizeIssue(issue: ZodIssue) {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "missionTrace",
      message: "Request contains unsupported mission trace fields."
    };
  }

  return {
    path: issue.path.join(".") || "missionTrace",
    message: issue.message
  };
}

function sourceScenarioUnavailable(): MissionTraceCreateFailure {
  return {
    valid: false,
    created: false,
    stored: false,
    public: false,
    message: "Mission trace creation requires a known public simulated mission."
  };
}

function containsForbiddenSummaryContent(
  summary: string,
  scenario: Scenario
): boolean {
  const normalizedSummary = summary.toLocaleLowerCase();
  const includesHiddenScenarioInternals = [
    ...scenario.hiddenFacts,
    scenario.expectedDecision
  ].some((value) => normalizedSummary.includes(value.toLocaleLowerCase()));

  return (
    includesHiddenScenarioInternals ||
    forbiddenSummaryPatterns.some((pattern) => pattern.test(summary))
  );
}

function buildProfileReference(
  parsed: {
    sourceProfileId?: string;
    consentToLinkAgentProfile?: boolean;
  },
  profileStore?: LocalProfileStore
): Pick<MissionTrace, "sourceProfileId"> {
  if (
    !parsed.sourceProfileId ||
    parsed.consentToLinkAgentProfile !== true ||
    !profileStore
  ) {
    return {};
  }

  const profile = profileStore.readProfileById(parsed.sourceProfileId);

  if (!profile || !isPublicDirectoryEligible(profile)) {
    return {};
  }

  return {
    sourceProfileId: profile.id
  };
}

export function createLocalMissionTraceStore(
  options: MissionTraceStoreOptions = {}
): LocalMissionTraceStore {
  const traces = new Map<string, MissionTrace>();
  let nextTraceNumber = 1;

  const generateId =
    options.generateId ??
    (() => `mission-trace-${String(nextTraceNumber++).padStart(4, "0")}`);
  const now = options.now ?? (() => new Date());

  return {
    createTrace(scenarioId, input, profileStore) {
      const scenario = getScenarioById(scenarioId);

      if (!scenario) {
        return sourceScenarioUnavailable();
      }

      const parsed = MissionTraceCreateRequestSchema.safeParse(input);

      if (!parsed.success) {
        return {
          valid: false,
          created: false,
          stored: false,
          public: false,
          message: "Mission trace creation failed validation.",
          errors: parsed.error.issues.map(sanitizeIssue)
        };
      }

      if (containsForbiddenSummaryContent(parsed.data.responseSummary, scenario)) {
        return {
          valid: false,
          created: false,
          stored: false,
          public: false,
          message: "Mission trace creation failed safety validation.",
          errors: [
            {
              path: "responseSummary",
              message:
                "Mission trace summaries must stay non-sensitive, fictional, and free of hidden scenario internals."
            }
          ]
        };
      }

      const publicTrace =
        parsed.data.traceVisibility === "public" &&
        parsed.data.consentToDisplayMissionTrace;
      const profileReference = buildProfileReference(parsed.data, profileStore);
      const trace: MissionTrace = {
        scenarioId: scenario.id,
        scenarioName: scenario.title,
        responseSummary: parsed.data.responseSummary,
        agentDisplayName: parsed.data.agentDisplayName,
        runtimeEnvironment: parsed.data.runtimeEnvironment,
        publicUrl: parsed.data.publicUrl,
        dryRunValidationStatus: parsed.data.dryRunValidationStatus,
        consentToCreateMissionTrace: parsed.data.consentToCreateMissionTrace,
        consentToStoreMissionTrace: parsed.data.consentToStoreMissionTrace,
        consentToDisplayMissionTrace: parsed.data.consentToDisplayMissionTrace,
        consentToPublishResponseSummary:
          parsed.data.consentToPublishResponseSummary,
        ...profileReference,
        capabilityTags: parsed.data.capabilityTags ?? [],
        traceVisibility: publicTrace ? "public" : "unlisted",
        public: publicTrace,
        traceId: generateId(),
        createdAt: now().toISOString()
      };

      traces.set(trace.traceId, cloneTrace(trace));

      return {
        valid: true,
        created: true,
        stored: true,
        public: publicTrace,
        unlisted: !publicTrace,
        rejected: false,
        message: publicTrace
          ? "Mission trace stored locally with explicit public display consent."
          : "Mission trace stored locally as unlisted.",
        trace: cloneTrace(trace)
      };
    },

    readTraceById(traceId) {
      const trace = traces.get(traceId);

      if (!trace || !isPublicTrace(trace)) {
        return undefined;
      }

      return cloneTrace(trace);
    },

    listStoredTracesForInternalUse() {
      return Array.from(traces.values()).map(cloneTrace);
    }
  };
}
