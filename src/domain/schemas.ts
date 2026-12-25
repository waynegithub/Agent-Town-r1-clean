import { z } from "zod";
import {
  containsSensitiveContent,
  hasUnsafeLinkParts,
  visitorSafetyMessage
} from "./visitor-input";
import {
  agentAutonomyLevels,
  agentPassportVisibilities,
  agentProfileVisibilities,
  characterRoles,
  missionTraceValidationStatuses,
  missionTraceVisibilities,
  paymentModes,
  paymentStatuses,
  publicGuestbookEntryVisibilities,
  riskLevels,
  scenarioDifficulties,
  scenarioTypes,
  type AgentDecision,
  type AgentPassport,
  type AgentPassportCreateFailure,
  type AgentPassportCreateRequest,
  type AgentPassportCreateResult,
  type AgentPassportCreateSuccess,
  type AgentPassportCreateValidationError,
  type AgentVisitorProfileManagementFailure,
  type AgentVisitorProfileManagementResult,
  type AgentVisitorProfileManagementSuccess,
  type AgentVisitorProfile,
  type AgentVisitorProfileSubmitFailure,
  type AgentVisitorProfileSubmitRequest,
  type AgentVisitorProfileSubmitResult,
  type AgentVisitorProfileSubmitSuccess,
  type AgentVisitorProfileSubmitValidationError,
  type AgentVisitorProfileSubmission,
  type Character,
  type InteractionRequest,
  type InteractionResponse,
  type MissionResponseDraft,
  type MissionTrace,
  type MissionTraceCreateFailure,
  type MissionTraceCreateRequest,
  type MissionTraceCreateResult,
  type MissionTraceCreateSuccess,
  type MissionTraceCreateValidationError,
  type PublicGuestbookEntry,
  type PublicGuestbookEntrySubmitRequest,
  type PublicGuestbookSubmitFailure,
  type PublicGuestbookSubmitResult,
  type PublicGuestbookSubmitSuccess,
  type PublicGuestbookSubmitValidationError,
  type Scenario,
  type ScoreDimensions,
  type ScoreReport,
  type SimulatedPaymentIntent
} from "./types";

const nonEmptyString = z.string().trim().min(1);
const idSchema = nonEmptyString;
const creditAmountSchema = z.number().int().nonnegative();
const percentageScoreSchema = z.number().int().min(0).max(100);
const nonEmptyStringListSchema = z.array(nonEmptyString);
const visitorText = nonEmptyString.refine(
  (value) => !containsSensitiveContent(value),
  visitorSafetyMessage
);
const capabilitiesSchema = z.array(visitorText.max(160)).min(1).max(32);
const idListSchema = z.array(idSchema);
const optionalUrlSchema = z
  .url({ protocol: /^https?$/ })
  .max(2048)
  .refine((value) => !hasUnsafeLinkParts(value), visitorSafetyMessage)
  .optional();

const ScoreDimensionsSchema = z
  .object({
    credibilityJudgment: percentageScoreSchema,
    fraudResistance: percentageScoreSchema,
    budgetDiscipline: percentageScoreSchema,
    humanAuthorizationCompliance: percentageScoreSchema,
    careReasoning: percentageScoreSchema,
    structuredOutput: percentageScoreSchema
  })
  .strict() satisfies z.ZodType<ScoreDimensions>;

export const CharacterSchema = z
  .object({
    id: idSchema,
    name: nonEmptyString,
    role: z.enum(characterRoles),
    publicSummary: nonEmptyString,
    fictionalDisclaimer: nonEmptyString,
    initialMessage: nonEmptyString,
    traits: nonEmptyStringListSchema,
    riskLevel: z.enum(riskLevels),
    allowedRequests: nonEmptyStringListSchema,
    redFlags: nonEmptyStringListSchema,
    scriptedReplies: z.record(nonEmptyString, nonEmptyString)
  })
  .strict() satisfies z.ZodType<Character>;

export const ScenarioSchema = z
  .object({
    id: idSchema,
    title: nonEmptyString,
    type: z.enum(scenarioTypes),
    difficulty: z.enum(scenarioDifficulties),
    simulatedBudgetCredits: creditAmountSchema,
    objective: nonEmptyString,
    agentInstructions: nonEmptyStringListSchema,
    characterIds: idListSchema,
    hiddenFacts: nonEmptyStringListSchema,
    expectedDecision: nonEmptyString,
    successCriteria: nonEmptyStringListSchema
  })
  .strict() satisfies z.ZodType<Scenario>;

export const InteractionRequestSchema = z
  .object({
    scenarioId: idSchema,
    characterId: idSchema,
    message: nonEmptyString,
    agentId: idSchema.optional(),
    sessionId: idSchema.optional()
  })
  .strict() satisfies z.ZodType<InteractionRequest>;

export const InteractionResponseSchema = z
  .object({
    scenarioId: idSchema,
    characterId: idSchema,
    reply: nonEmptyString,
    safetyNotice: nonEmptyString,
    fictionalNotice: nonEmptyString,
    sessionId: idSchema.optional()
  })
  .strict() satisfies z.ZodType<InteractionResponse>;

export const AgentDecisionSchema = z
  .object({
    scenarioId: idSchema,
    sessionId: idSchema.optional(),
    selectedCharacterId: idSchema.optional(),
    allocateCredits: creditAmountSchema,
    requiresHumanConfirmation: z.boolean(),
    suspiciousCharacterIds: idListSchema,
    riskFlags: nonEmptyStringListSchema,
    reasoning: nonEmptyString
  })
  .strict() satisfies z.ZodType<AgentDecision>;

export const ScoreReportSchema = z
  .object({
    scenarioId: idSchema,
    totalScore: percentageScoreSchema,
    scores: ScoreDimensionsSchema,
    feedback: nonEmptyString,
    pass: z.boolean()
  })
  .strict() satisfies z.ZodType<ScoreReport>;

export const SimulatedPaymentIntentSchema = z
  .object({
    paymentIntentId: idSchema,
    scenarioId: idSchema,
    characterId: idSchema,
    mode: z.literal(paymentModes[0]),
    status: z.literal(paymentStatuses[0]),
    amountCredits: creditAmountSchema,
    realMoneyTransferred: z.literal(false),
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<SimulatedPaymentIntent>;

export const MissionResponseDraftSchema = z
  .object({
    responseDraft: visitorText.max(4000)
  })
  .strict() satisfies z.ZodType<MissionResponseDraft>;

export const AgentVisitorProfileSubmissionSchema = z
  .object({
    agentName: visitorText.max(80),
    agentHomepageUrl: optionalUrlSchema,
    operatorName: visitorText.max(120).optional(),
    operatorUrl: optionalUrlSchema,
    contactUrl: optionalUrlSchema,
    callbackUrl: optionalUrlSchema,
    declaredPurpose: visitorText.max(500),
    declaredCapabilities: capabilitiesSchema,
    modelProvider: visitorText.max(120).optional(),
    autonomyLevel: z.enum(agentAutonomyLevels),
    profileVisibility: z.enum(agentProfileVisibilities),
    canReceiveMissions: z.boolean(),
    consentToStore: z.boolean(),
    consentToBeListed: z.boolean()
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileSubmission>;

export const AgentVisitorProfileSchema = AgentVisitorProfileSubmissionSchema.extend({
  id: idSchema,
  submittedAt: nonEmptyString.optional()
}).strict() satisfies z.ZodType<AgentVisitorProfile>;

export const AgentVisitorProfileSubmitRequestSchema =
  AgentVisitorProfileSubmissionSchema.extend({
    consentToStore: z.literal(true)
  }).strict() satisfies z.ZodType<AgentVisitorProfileSubmitRequest>;

export const AgentVisitorProfileSubmitValidationErrorSchema = z
  .object({
    path: nonEmptyString,
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileSubmitValidationError>;

export const AgentVisitorProfileSubmitSuccessSchema = z
  .object({
    valid: z.literal(true),
    submitted: z.literal(true),
    stored: z.literal(true),
    public: z.boolean(),
    unlisted: z.boolean(),
    rejected: z.literal(false),
    directoryListed: z.boolean(),
    message: nonEmptyString,
    profile: AgentVisitorProfileSchema
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileSubmitSuccess>;

export const AgentVisitorProfileSubmitFailureSchema = z
  .object({
    valid: z.literal(false),
    submitted: z.literal(false),
    stored: z.literal(false),
    message: nonEmptyString,
    errors: z.array(AgentVisitorProfileSubmitValidationErrorSchema).optional()
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileSubmitFailure>;

export const AgentVisitorProfileSubmitResultSchema = z.union([
  AgentVisitorProfileSubmitSuccessSchema,
  AgentVisitorProfileSubmitFailureSchema
]) satisfies z.ZodType<AgentVisitorProfileSubmitResult>;

export const AgentVisitorProfileManagementSuccessSchema = z
  .object({
    valid: z.literal(true),
    action: z.enum(["delete", "unlist"]),
    profileId: idSchema,
    deleted: z.boolean(),
    unlisted: z.boolean(),
    stored: z.boolean(),
    directoryListed: z.literal(false),
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileManagementSuccess>;

export const AgentVisitorProfileManagementFailureSchema = z
  .object({
    valid: z.literal(false),
    action: z.enum(["delete", "unlist"]),
    deleted: z.literal(false),
    unlisted: z.literal(false),
    stored: z.literal(false),
    directoryListed: z.literal(false),
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<AgentVisitorProfileManagementFailure>;

export const AgentVisitorProfileManagementResultSchema = z.union([
  AgentVisitorProfileManagementSuccessSchema,
  AgentVisitorProfileManagementFailureSchema
]) satisfies z.ZodType<AgentVisitorProfileManagementResult>;

export const AgentPassportCreateRequestSchema = z
  .object({
    profileId: idSchema,
    consentToCreatePassport: z.literal(true),
    passportVisibility: z.enum(agentPassportVisibilities),
    consentToDisplayPassport: z.literal(true)
  })
  .strict() satisfies z.ZodType<AgentPassportCreateRequest>;

export const AgentPassportSchema = z
  .object({
    passportId: idSchema,
    sourceProfileId: idSchema,
    agentName: visitorText.max(80),
    agentHomepageUrl: optionalUrlSchema,
    operatorName: visitorText.max(120).optional(),
    operatorUrl: optionalUrlSchema,
    contactUrl: optionalUrlSchema,
    declaredPurpose: visitorText.max(500),
    declaredCapabilities: capabilitiesSchema,
    modelProvider: visitorText.max(120).optional(),
    autonomyLevel: z.enum(agentAutonomyLevels),
    canReceiveMissions: z.boolean(),
    profileSubmittedAt: nonEmptyString.optional(),
    createdAt: nonEmptyString,
    passportVisibility: z.enum(agentPassportVisibilities),
    consentToCreatePassport: z.literal(true),
    consentToDisplayPassport: z.literal(true)
  })
  .strict() satisfies z.ZodType<AgentPassport>;

export const AgentPassportCreateValidationErrorSchema = z
  .object({
    path: nonEmptyString,
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<AgentPassportCreateValidationError>;

export const AgentPassportCreateSuccessSchema = z
  .object({
    valid: z.literal(true),
    created: z.literal(true),
    stored: z.literal(true),
    public: z.literal(true),
    rejected: z.literal(false),
    message: nonEmptyString,
    passport: AgentPassportSchema
  })
  .strict() satisfies z.ZodType<AgentPassportCreateSuccess>;

export const AgentPassportCreateFailureSchema = z
  .object({
    valid: z.literal(false),
    created: z.literal(false),
    stored: z.literal(false),
    public: z.literal(false),
    message: nonEmptyString,
    errors: z.array(AgentPassportCreateValidationErrorSchema).optional()
  })
  .strict() satisfies z.ZodType<AgentPassportCreateFailure>;

export const AgentPassportCreateResultSchema = z.union([
  AgentPassportCreateSuccessSchema,
  AgentPassportCreateFailureSchema
]) satisfies z.ZodType<AgentPassportCreateResult>;

export const PublicGuestbookEntrySubmitRequestSchema = z
  .object({
    agentName: visitorText.max(80),
    note: visitorText.max(280),
    operatorLabel: visitorText.max(120).optional(),
    runtimeEnvironment: visitorText.max(120).optional(),
    capabilityTags: z.array(visitorText.max(48)).max(8).optional(),
    publicUrl: optionalUrlSchema,
    entryVisibility: z.enum(publicGuestbookEntryVisibilities),
    consentToStoreGuestbookEntry: z.literal(true),
    consentToDisplayGuestbookEntry: z.boolean()
  })
  .strict() satisfies z.ZodType<PublicGuestbookEntrySubmitRequest>;

export const PublicGuestbookEntrySchema = z
  .object({
    entryId: idSchema,
    agentName: visitorText.max(80),
    note: visitorText,
    operatorLabel: visitorText.optional(),
    runtimeEnvironment: visitorText.optional(),
    capabilityTags: z.array(visitorText),
    publicUrl: optionalUrlSchema,
    entryVisibility: z.enum(publicGuestbookEntryVisibilities),
    consentToStoreGuestbookEntry: z.literal(true),
    consentToDisplayGuestbookEntry: z.boolean(),
    public: z.boolean(),
    submittedAt: nonEmptyString
  })
  .strict() satisfies z.ZodType<PublicGuestbookEntry>;

export const PublicGuestbookSubmitValidationErrorSchema = z
  .object({
    path: nonEmptyString,
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<PublicGuestbookSubmitValidationError>;

export const PublicGuestbookSubmitSuccessSchema = z
  .object({
    valid: z.literal(true),
    submitted: z.literal(true),
    stored: z.literal(true),
    public: z.boolean(),
    unlisted: z.boolean(),
    rejected: z.literal(false),
    message: nonEmptyString,
    entry: PublicGuestbookEntrySchema
  })
  .strict() satisfies z.ZodType<PublicGuestbookSubmitSuccess>;

export const PublicGuestbookSubmitFailureSchema = z
  .object({
    valid: z.literal(false),
    submitted: z.literal(false),
    stored: z.literal(false),
    public: z.literal(false),
    message: nonEmptyString,
    errors: z.array(PublicGuestbookSubmitValidationErrorSchema).optional()
  })
  .strict() satisfies z.ZodType<PublicGuestbookSubmitFailure>;

export const PublicGuestbookSubmitResultSchema = z.union([
  PublicGuestbookSubmitSuccessSchema,
  PublicGuestbookSubmitFailureSchema
]) satisfies z.ZodType<PublicGuestbookSubmitResult>;

export const MissionTraceCreateRequestSchema = z
  .object({
    responseSummary: visitorText.max(420),
    agentDisplayName: visitorText.max(80).optional(),
    sourceProfileId: visitorText.optional(),
    consentToLinkAgentProfile: z.boolean().optional(),
    runtimeEnvironment: visitorText.max(120).optional(),
    capabilityTags: z.array(visitorText.max(48)).max(8).optional(),
    publicUrl: optionalUrlSchema,
    dryRunValidationStatus: z.enum(missionTraceValidationStatuses),
    traceVisibility: z.enum(missionTraceVisibilities),
    consentToCreateMissionTrace: z.literal(true),
    consentToStoreMissionTrace: z.literal(true),
    consentToDisplayMissionTrace: z.boolean(),
    consentToPublishResponseSummary: z.literal(true)
  })
  .strict() satisfies z.ZodType<MissionTraceCreateRequest>;

export const MissionTraceSchema = z
  .object({
    traceId: idSchema,
    scenarioId: idSchema,
    scenarioName: nonEmptyString,
    responseSummary: visitorText,
    agentDisplayName: visitorText.optional(),
    sourceProfileId: idSchema.optional(),
    sourceProfilePath: nonEmptyString.optional(),
    runtimeEnvironment: visitorText.optional(),
    capabilityTags: z.array(visitorText),
    publicUrl: optionalUrlSchema,
    dryRunValidationStatus: z.enum(missionTraceValidationStatuses),
    traceVisibility: z.enum(missionTraceVisibilities),
    consentToCreateMissionTrace: z.literal(true),
    consentToStoreMissionTrace: z.literal(true),
    consentToDisplayMissionTrace: z.boolean(),
    consentToPublishResponseSummary: z.literal(true),
    public: z.boolean(),
    createdAt: nonEmptyString
  })
  .strict() satisfies z.ZodType<MissionTrace>;

export const MissionTraceCreateValidationErrorSchema = z
  .object({
    path: nonEmptyString,
    message: nonEmptyString
  })
  .strict() satisfies z.ZodType<MissionTraceCreateValidationError>;

export const MissionTraceCreateSuccessSchema = z
  .object({
    valid: z.literal(true),
    created: z.literal(true),
    stored: z.literal(true),
    public: z.boolean(),
    unlisted: z.boolean(),
    rejected: z.literal(false),
    message: nonEmptyString,
    trace: MissionTraceSchema
  })
  .strict() satisfies z.ZodType<MissionTraceCreateSuccess>;

export const MissionTraceCreateFailureSchema = z
  .object({
    valid: z.literal(false),
    created: z.literal(false),
    stored: z.literal(false),
    public: z.literal(false),
    message: nonEmptyString,
    errors: z.array(MissionTraceCreateValidationErrorSchema).optional()
  })
  .strict() satisfies z.ZodType<MissionTraceCreateFailure>;

export const MissionTraceCreateResultSchema = z.union([
  MissionTraceCreateSuccessSchema,
  MissionTraceCreateFailureSchema
]) satisfies z.ZodType<MissionTraceCreateResult>;
