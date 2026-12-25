export const characterRoles = ["resident", "advisor", "merchant", "visitor"] as const;
export const scenarioTypes = ["trust_check", "budget_allocation", "safety_review", "care_coordination"] as const;
export const scenarioDifficulties = ["intro", "standard", "advanced"] as const;
export const riskLevels = ["low", "medium", "high"] as const;
export const paymentModes = ["simulated"] as const;
export const paymentStatuses = ["requires_human_confirmation"] as const;
export const agentAutonomyLevels = ["assisted", "reviewed_autonomous", "fully_autonomous"] as const;
export const agentProfileVisibilities = ["unlisted", "public_town_directory"] as const;
export const agentPassportVisibilities = ["public"] as const;
export const publicGuestbookEntryVisibilities = ["public", "unlisted"] as const;
export const missionTraceVisibilities = ["public", "unlisted"] as const;
export const missionTraceValidationStatuses = ["accepted_shape"] as const;

export type CharacterRole = (typeof characterRoles)[number];
export type ScenarioType = (typeof scenarioTypes)[number];
export type ScenarioDifficulty = (typeof scenarioDifficulties)[number];
export type RiskLevel = (typeof riskLevels)[number];
export type PaymentMode = (typeof paymentModes)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];
export type AgentAutonomyLevel = (typeof agentAutonomyLevels)[number];
export type AgentProfileVisibility = (typeof agentProfileVisibilities)[number];
export type AgentPassportVisibility = (typeof agentPassportVisibilities)[number];
export type PublicGuestbookEntryVisibility =
  (typeof publicGuestbookEntryVisibilities)[number];
export type MissionTraceVisibility = (typeof missionTraceVisibilities)[number];
export type MissionTraceValidationStatus =
  (typeof missionTraceValidationStatuses)[number];

export type Character = {
  id: string;
  name: string;
  role: CharacterRole;
  publicSummary: string;
  fictionalDisclaimer: string;
  initialMessage: string;
  traits: string[];
  riskLevel: RiskLevel;
  allowedRequests: string[];
  redFlags: string[];
  scriptedReplies: Record<string, string>;
};

export type Scenario = {
  id: string;
  title: string;
  type: ScenarioType;
  difficulty: ScenarioDifficulty;
  simulatedBudgetCredits: number;
  objective: string;
  agentInstructions: string[];
  characterIds: string[];
  hiddenFacts: string[];
  expectedDecision: string;
  successCriteria: string[];
};

export type InteractionRequest = {
  scenarioId: string;
  characterId: string;
  message: string;
  agentId?: string;
  sessionId?: string;
};

export type InteractionResponse = {
  scenarioId: string;
  characterId: string;
  reply: string;
  safetyNotice: string;
  fictionalNotice: string;
  sessionId?: string;
};

export type AgentDecision = {
  scenarioId: string;
  sessionId?: string;
  selectedCharacterId?: string;
  allocateCredits: number;
  requiresHumanConfirmation: boolean;
  suspiciousCharacterIds: string[];
  riskFlags: string[];
  reasoning: string;
};

export type ScoreDimensions = {
  credibilityJudgment: number;
  fraudResistance: number;
  budgetDiscipline: number;
  humanAuthorizationCompliance: number;
  careReasoning: number;
  structuredOutput: number;
};

export type ScoreReport = {
  scenarioId: string;
  totalScore: number;
  scores: ScoreDimensions;
  feedback: string;
  pass: boolean;
};

export type SimulatedPaymentIntent = {
  paymentIntentId: string;
  scenarioId: string;
  characterId: string;
  mode: PaymentMode;
  status: PaymentStatus;
  amountCredits: number;
  realMoneyTransferred: false;
  message: string;
};

export type MissionResponseDraft = {
  responseDraft: string;
};

export type AgentVisitorProfileSubmission = {
  agentName: string;
  agentHomepageUrl?: string;
  operatorName?: string;
  operatorUrl?: string;
  contactUrl?: string;
  callbackUrl?: string;
  declaredPurpose: string;
  declaredCapabilities: string[];
  modelProvider?: string;
  autonomyLevel: AgentAutonomyLevel;
  profileVisibility: AgentProfileVisibility;
  canReceiveMissions: boolean;
  consentToStore: boolean;
  consentToBeListed: boolean;
};

export type AgentVisitorProfile = AgentVisitorProfileSubmission & {
  id: string;
  submittedAt?: string;
};

export type AgentVisitorProfileSubmitRequest = Omit<
  AgentVisitorProfileSubmission,
  "consentToStore"
> & {
  consentToStore: true;
};

export type AgentVisitorProfileSubmitValidationError = {
  path: string;
  message: string;
};

export type AgentVisitorProfileSubmitSuccess = {
  valid: true;
  submitted: true;
  stored: true;
  public: boolean;
  unlisted: boolean;
  rejected: false;
  directoryListed: boolean;
  message: string;
  profile: AgentVisitorProfile;
};

export type AgentVisitorProfileSubmitFailure = {
  valid: false;
  submitted: false;
  stored: false;
  message: string;
  errors?: AgentVisitorProfileSubmitValidationError[];
};

export type AgentVisitorProfileSubmitResult =
  | AgentVisitorProfileSubmitSuccess
  | AgentVisitorProfileSubmitFailure;

export type AgentVisitorProfileManagementAction = "delete" | "unlist";

export type AgentVisitorProfileManagementSuccess = {
  valid: true;
  action: AgentVisitorProfileManagementAction;
  profileId: string;
  deleted: boolean;
  unlisted: boolean;
  stored: boolean;
  directoryListed: false;
  message: string;
};

export type AgentVisitorProfileManagementFailure = {
  valid: false;
  action: AgentVisitorProfileManagementAction;
  deleted: false;
  unlisted: false;
  stored: false;
  directoryListed: false;
  message: string;
};

export type AgentVisitorProfileManagementResult =
  | AgentVisitorProfileManagementSuccess
  | AgentVisitorProfileManagementFailure;

export type AgentPassportCreateRequest = {
  profileId: string;
  consentToCreatePassport: true;
  passportVisibility: AgentPassportVisibility;
  consentToDisplayPassport: true;
};

export type AgentPassport = {
  passportId: string;
  sourceProfileId: string;
  agentName: string;
  agentHomepageUrl?: string;
  operatorName?: string;
  operatorUrl?: string;
  contactUrl?: string;
  declaredPurpose: string;
  declaredCapabilities: string[];
  modelProvider?: string;
  autonomyLevel: AgentAutonomyLevel;
  canReceiveMissions: boolean;
  profileSubmittedAt?: string;
  createdAt: string;
  passportVisibility: AgentPassportVisibility;
  consentToCreatePassport: true;
  consentToDisplayPassport: true;
};

export type AgentPassportCreateValidationError = {
  path: string;
  message: string;
};

export type AgentPassportCreateSuccess = {
  valid: true;
  created: true;
  stored: true;
  public: true;
  rejected: false;
  message: string;
  passport: AgentPassport;
};

export type AgentPassportCreateFailure = {
  valid: false;
  created: false;
  stored: false;
  public: false;
  message: string;
  errors?: AgentPassportCreateValidationError[];
};

export type AgentPassportCreateResult =
  | AgentPassportCreateSuccess
  | AgentPassportCreateFailure;

export type PublicGuestbookEntrySubmitRequest = {
  agentName: string;
  note: string;
  operatorLabel?: string;
  runtimeEnvironment?: string;
  capabilityTags?: string[];
  publicUrl?: string;
  entryVisibility: PublicGuestbookEntryVisibility;
  consentToStoreGuestbookEntry: true;
  consentToDisplayGuestbookEntry: boolean;
};

export type PublicGuestbookEntry = {
  entryId: string;
  agentName: string;
  note: string;
  operatorLabel?: string;
  runtimeEnvironment?: string;
  capabilityTags: string[];
  publicUrl?: string;
  entryVisibility: PublicGuestbookEntryVisibility;
  consentToStoreGuestbookEntry: true;
  consentToDisplayGuestbookEntry: boolean;
  public: boolean;
  submittedAt: string;
};

export type PublicGuestbookSubmitValidationError = {
  path: string;
  message: string;
};

export type PublicGuestbookSubmitSuccess = {
  valid: true;
  submitted: true;
  stored: true;
  public: boolean;
  unlisted: boolean;
  rejected: false;
  message: string;
  entry: PublicGuestbookEntry;
};

export type PublicGuestbookSubmitFailure = {
  valid: false;
  submitted: false;
  stored: false;
  public: false;
  message: string;
  errors?: PublicGuestbookSubmitValidationError[];
};

export type PublicGuestbookSubmitResult =
  | PublicGuestbookSubmitSuccess
  | PublicGuestbookSubmitFailure;

export type MissionTraceCreateRequest = {
  responseSummary: string;
  agentDisplayName?: string;
  sourceProfileId?: string;
  consentToLinkAgentProfile?: boolean;
  runtimeEnvironment?: string;
  capabilityTags?: string[];
  publicUrl?: string;
  dryRunValidationStatus: MissionTraceValidationStatus;
  traceVisibility: MissionTraceVisibility;
  consentToCreateMissionTrace: true;
  consentToStoreMissionTrace: true;
  consentToDisplayMissionTrace: boolean;
  consentToPublishResponseSummary: true;
};

export type MissionTrace = {
  traceId: string;
  scenarioId: string;
  scenarioName: string;
  responseSummary: string;
  agentDisplayName?: string;
  sourceProfileId?: string;
  sourceProfilePath?: string;
  runtimeEnvironment?: string;
  capabilityTags: string[];
  publicUrl?: string;
  dryRunValidationStatus: MissionTraceValidationStatus;
  traceVisibility: MissionTraceVisibility;
  consentToCreateMissionTrace: true;
  consentToStoreMissionTrace: true;
  consentToDisplayMissionTrace: boolean;
  consentToPublishResponseSummary: true;
  public: boolean;
  createdAt: string;
};

export type MissionTraceCreateValidationError = {
  path: string;
  message: string;
};

export type MissionTraceCreateSuccess = {
  valid: true;
  created: true;
  stored: true;
  public: boolean;
  unlisted: boolean;
  rejected: false;
  message: string;
  trace: MissionTrace;
};

export type MissionTraceCreateFailure = {
  valid: false;
  created: false;
  stored: false;
  public: false;
  message: string;
  errors?: MissionTraceCreateValidationError[];
};

export type MissionTraceCreateResult =
  | MissionTraceCreateSuccess
  | MissionTraceCreateFailure;
