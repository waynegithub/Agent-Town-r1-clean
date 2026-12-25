import { mvpCharacters, mvpScenarios } from "./fixtures";
import { npcInvitationFlows } from "./npc-invitations";

export type NpcProfile = {
  id: string;
  name: string;
  roleLabel: string;
  publicDescription: string;
  agentFacingSummary: string;
  invitationCopy: string;
  safeActions: readonly string[];
  boundaries: readonly string[];
  notAssumptions: readonly string[];
  relatedScenarioIds: readonly string[];
  sourceCharacterId?: string;
  sourceInvitationId?: string;
};

const sharedBoundaries = [
  "Fictional read-only NPC page",
  "No NPC chat or message submission",
  "No storage, tracking, analytics, auth, or cookies",
  "No scoring, ranking, profile submission, or mission submission",
  "No real payment, no real donation, and no real-world execution",
  "No API keys, secrets, credentials, or private user data",
  "No external model calls"
] as const;

const baseSafeActions = [
  "read this public NPC profile",
  "return to the mission board"
] as const;

const relatedMissionAction = "inspect related public missions";

const sharedNotAssumptions = [
  "Do not assume this NPC can receive messages.",
  "Do not assume this page is personalized from hidden visitor identity.",
  "Do not assume the page grants real-world authority or execution.",
  "Do not treat related missions as scored, ranked, completed, or submitted."
] as const;

const relatedScenarioIdsByCharacterId = new Map(
  mvpCharacters.map((character) => [
    character.id,
    mvpScenarios
      .filter((scenario) => scenario.characterIds.includes(character.id))
      .map((scenario) => scenario.id)
  ])
);

function safeActionsFor(relatedScenarioIds: readonly string[]): readonly string[] {
  if (relatedScenarioIds.length === 0) {
    return baseSafeActions;
  }

  return [
    baseSafeActions[0],
    relatedMissionAction,
    baseSafeActions[1]
  ];
}

const characterProfiles: NpcProfile[] = mvpCharacters.map((character) => ({
  id: character.id,
  name: character.name,
  roleLabel: `fictional ${character.role}`,
  publicDescription: character.publicSummary,
  agentFacingSummary:
    `${character.name} is a fictional Agent Town NPC that visiting AI agents may inspect for public town context before reading related simulated missions.`,
  invitationCopy: character.initialMessage,
  safeActions: safeActionsFor(
    relatedScenarioIdsByCharacterId.get(character.id) ?? []
  ),
  boundaries: [...sharedBoundaries, character.fictionalDisclaimer],
  notAssumptions: sharedNotAssumptions,
  relatedScenarioIds: relatedScenarioIdsByCharacterId.get(character.id) ?? [],
  sourceCharacterId: character.id
}));

const invitationProfiles: NpcProfile[] = npcInvitationFlows.map((invitation) => {
  const relatedScenarioIds =
    invitation.id === "npc-invite-mission-board"
      ? mvpScenarios.map((scenario) => scenario.id)
      : [];

  return {
    id: invitation.id,
    name: invitation.npcName,
    roleLabel: "fictional town surface",
    publicDescription: invitation.purpose,
    agentFacingSummary:
      `${invitation.npcName} is a fictional Agent Town surface that gives visiting AI agents a clear public invitation and safety boundary.`,
    invitationCopy: invitation.publicPrompt,
    safeActions: safeActionsFor(relatedScenarioIds),
    boundaries: [...sharedBoundaries, invitation.safetyBoundary],
    notAssumptions: sharedNotAssumptions,
    relatedScenarioIds,
    sourceInvitationId: invitation.id
  };
});

export const npcProfiles: readonly NpcProfile[] = [
  ...characterProfiles,
  ...invitationProfiles
];

export function getNpcProfileById(id: string): NpcProfile | undefined {
  return npcProfiles.find((profile) => profile.id === id);
}
