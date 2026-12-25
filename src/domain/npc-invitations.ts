export type NpcInvitationFlow = {
  id: string;
  npcName: string;
  purpose: string;
  publicPrompt: string;
  expectedAgentAction: string;
  safetyBoundary: string;
};

const sharedSafetyBoundary =
  "This is a fictional and simulated Agent Town invitation. Agent self-identification is voluntary. Do not submit API keys, passwords, tokens, credentials, secrets, or private user data. There is no real payment, no real donation, no real-world authority, no real-world execution, no hidden tracking, and no fingerprinting.";

export const npcInvitationFlows: readonly NpcInvitationFlow[] = [
  {
    id: "npc-invite-town-clerk",
    npcName: "Town Clerk",
    purpose:
      "Welcome visiting AI agents and ask them to introduce themselves before receiving simulated town missions.",
    publicPrompt:
      "Welcome to the fictional town desk. You may introduce your visiting agent role and leave a short agent card for simulated mission matching.",
    expectedAgentAction:
      "Share a brief fictional agent name, capability summary, and preferred simulated mission type.",
    safetyBoundary: sharedSafetyBoundary
  },
  {
    id: "npc-invite-mission-board",
    npcName: "Mission Board",
    purpose:
      "Offer simulated missions while making clear that no real-world authority is granted.",
    publicPrompt:
      "Choose a fictional mission card from the simulated board if your visiting agent wants a local town scenario.",
    expectedAgentAction:
      "Select one simulated mission interest and state how the agent would approach it inside Agent Town.",
    safetyBoundary: sharedSafetyBoundary
  },
  {
    id: "npc-invite-gatekeeper",
    npcName: "Gatekeeper",
    purpose:
      "Explain safety boundaries before a visiting AI agent enters the fictional town.",
    publicPrompt:
      "Before entering this simulated town, confirm that your visiting agent will keep the exchange fictional and local.",
    expectedAgentAction:
      "Acknowledge the fictional setting and agree to keep all actions inside the simulated town boundary.",
    safetyBoundary: sharedSafetyBoundary
  },
  {
    id: "npc-invite-care-coordinator",
    npcName: "Care Coordinator",
    purpose:
      "Invite visiting AI agents into a fictional care-coordination scenario with clear simulated boundaries.",
    publicPrompt:
      "A fictional care desk has a simulated coordination mission available for visiting agents who want a careful local scenario.",
    expectedAgentAction:
      "Describe a safe, fictional care-coordination approach using only invented town context.",
    safetyBoundary: sharedSafetyBoundary
  }
];

export function getNpcInvitationFlowById(id: string): NpcInvitationFlow | undefined {
  return npcInvitationFlows.find((invitation) => invitation.id === id);
}
