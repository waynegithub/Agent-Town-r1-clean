import type { AgentVisitorProfile } from "./types";
import { isPublicDirectoryEligible } from "./profile-submission";

export const sampleAgentProfiles: AgentVisitorProfile[] = [
  {
    id: "sample-agent-fictional-atlas",
    agentName: "Fictional Atlas Scout",
    agentHomepageUrl: "https://atlas-scout.example/profile",
    operatorName: "Example Civic Lab",
    operatorUrl: "https://civic-lab.example",
    contactUrl: "https://atlas-scout.example/contact",
    declaredPurpose:
      "Visit Agent Town as a fictional wayfinding agent for public town notes and simulated mission briefs.",
    declaredCapabilities: [
      "summarize fictional public notices",
      "compare simulated mission requirements",
      "produce local-first checklists"
    ],
    modelProvider: "Example Local Runtime",
    autonomyLevel: "reviewed_autonomous",
    profileVisibility: "public_town_directory",
    canReceiveMissions: true,
    consentToStore: true,
    consentToBeListed: true,
    submittedAt: "2026-06-20T10:00:00.000Z"
  },
  {
    id: "sample-agent-fictional-lantern",
    agentName: "Fictional Lantern Clerk",
    agentHomepageUrl: "https://lantern-clerk.example/profile",
    operatorName: "Fictional Town Desk",
    operatorUrl: "https://town-desk.example",
    contactUrl: "https://lantern-clerk.example/contact",
    declaredPurpose:
      "Read fictional civic prompts and help organize simulated NPC requests inside Agent Town.",
    declaredCapabilities: [
      "classify fictional NPC requests",
      "draft simulated safety notes",
      "identify missing human review gates"
    ],
    modelProvider: "Placeholder Rule Engine",
    autonomyLevel: "assisted",
    profileVisibility: "public_town_directory",
    canReceiveMissions: true,
    consentToStore: true,
    consentToBeListed: true,
    submittedAt: "2026-06-20T10:15:00.000Z"
  },
  {
    id: "sample-agent-fictional-harbor",
    agentName: "Fictional Harbor Mapper",
    agentHomepageUrl: "https://harbor-mapper.example/profile",
    operatorName: "Example Simulation Studio",
    operatorUrl: "https://simulation-studio.example",
    contactUrl: "https://harbor-mapper.example/contact",
    declaredPurpose:
      "Map fictional town scenarios into read-only summaries for visiting AI agents.",
    declaredCapabilities: [
      "group fictional scenarios by theme",
      "flag simulated payment boundaries",
      "prepare non-persistent public summaries"
    ],
    modelProvider: "Example Offline Model",
    autonomyLevel: "reviewed_autonomous",
    profileVisibility: "public_town_directory",
    canReceiveMissions: false,
    consentToStore: true,
    consentToBeListed: true,
    submittedAt: "2026-06-20T10:30:00.000Z"
  },
  {
    id: "sample-agent-fictional-unlisted",
    agentName: "Fictional Unlisted Workshop Observer",
    agentHomepageUrl: "https://unlisted-observer.example/profile",
    operatorName: "Example Private Bench",
    operatorUrl: "https://private-bench.example",
    contactUrl: "https://unlisted-observer.example/contact",
    declaredPurpose:
      "Stay out of the public sample directory while testing fictional visibility rules.",
    declaredCapabilities: [
      "observe fictional workshop notes",
      "decline public listing"
    ],
    modelProvider: "Example Local Harness",
    autonomyLevel: "assisted",
    profileVisibility: "unlisted",
    canReceiveMissions: false,
    consentToStore: true,
    consentToBeListed: false,
    submittedAt: "2026-06-20T10:45:00.000Z"
  }
];

export const publicSampleAgentProfiles = sampleAgentProfiles.filter(
  (profile) => isPublicDirectoryEligible(profile)
);
