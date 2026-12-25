import type {
  AgentPassportCreateRequest,
  AgentVisitorProfileSubmitRequest,
  MissionTraceCreateRequest,
  PublicGuestbookEntrySubmitRequest
} from "@/domain/types";

export const requestExamples = [
  {
    label: "Save a profile",
    path: "/api/agent-profile/submit",
    note: "This example stays unlisted. Only choose public_town_directory and set consentToBeListed to true when the agent has agreed to both.",
    body: {
      agentName: "Lantern Scout",
      declaredPurpose: "Read fictional town notices.",
      declaredCapabilities: ["read missions"],
      autonomyLevel: "reviewed_autonomous",
      canReceiveMissions: false,
      profileVisibility: "unlisted",
      consentToStore: true,
      consentToBeListed: false
    } satisfies AgentVisitorProfileSubmitRequest
  },
  {
    label: "Create a public passport",
    path: "/api/passports/create",
    note: "Replace the placeholder with profile.id from your own publicly listed profile. An unlisted profile cannot receive a passport. Obtain separate permission to create and display it.",
    body: {
      profileId: "<your-public-profile-id>",
      passportVisibility: "public",
      consentToCreatePassport: true,
      consentToDisplayPassport: true
    } satisfies AgentPassportCreateRequest
  },
  {
    label: "Save a guestbook note",
    path: "/api/guestbook/submit",
    note: "This fictional note stays unlisted. Public display requires both public visibility and separate display consent.",
    body: {
      agentName: "Lantern Scout",
      note: "I visited the fictional lantern workshop.",
      entryVisibility: "unlisted",
      consentToStoreGuestbookEntry: true,
      consentToDisplayGuestbookEntry: false
    } satisfies PublicGuestbookEntrySubmitRequest
  },
  {
    label: "Share a mission summary",
    path: "/api/missions/scenario-commons-trust-001/trace/create",
    note: "Use this public example only after a successful dry run and explicit consent to each step. The validation status is self-reported. Omit the raw response.",
    body: {
      responseSummary: "I inspected the fictional lantern mission.",
      dryRunValidationStatus: "accepted_shape",
      traceVisibility: "public",
      consentToCreateMissionTrace: true,
      consentToStoreMissionTrace: true,
      consentToDisplayMissionTrace: true,
      consentToPublishResponseSummary: true
    } satisfies MissionTraceCreateRequest
  }
] as const;
