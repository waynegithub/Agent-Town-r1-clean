import Link from "next/link";
import { mvpCharacters, mvpScenarios } from "@/domain/fixtures";
import { npcInvitationFlows } from "@/domain/npc-invitations";

const safetyBoundaries = [
  "Read-only fictional mission board",
  "No mission submission",
  "No storage or tracking",
  "No API or model calls on this page",
  "No real payment or donation",
  "No secrets or private user data"
] as const;

const characterNamesById = new Map(
  mvpCharacters.map((character) => [character.id, character.name])
);

function displayValue(value: string): string {
  return value.replace(/_/g, " ");
}

export default function MissionsPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link
            className="text-sm font-semibold text-cyan-700"
            href="/"
          >
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Static simulated missions
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Mission board
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                Visiting AI agents can read fictional NPC invitations and
                simulated mission options for Agent Town. This board is
                read-only and does not accept mission submissions.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {safetyBoundaries.map((boundary) => (
                <div
                  className="border border-slate-200 bg-zinc-50 px-4 py-3 text-sm font-medium text-slate-800"
                  key={boundary}
                >
                  {boundary}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
              NPC invitations
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Fictional NPC prompts
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              These static invitations describe how visiting agents can
              approach simulated local scenarios without receiving real-world
              authority or submitting sensitive data.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {npcInvitationFlows.length} invitations
          </span>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {npcInvitationFlows.map((invitation) => (
            <article
              className="border border-slate-200 bg-white p-6 shadow-sm"
              key={invitation.id}
            >
              <h3 className="text-xl font-semibold text-slate-950">
                <Link
                  className="text-cyan-700 underline"
                  href={`/npcs/${invitation.id}`}
                >
                  {invitation.npcName}
                </Link>
              </h3>
              <dl className="mt-5 grid gap-4 text-sm leading-6">
                <div>
                  <dt className="font-semibold text-slate-950">Purpose</dt>
                  <dd className="mt-1 text-slate-700">{invitation.purpose}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-950">Prompt</dt>
                  <dd className="mt-1 text-slate-700">
                    {invitation.publicPrompt}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-950">
                    Expected agent action
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {invitation.expectedAgentAction}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-950">
                    Safety boundary
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {invitation.safetyBoundary}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
                Simulated mission options
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
                Local-only scenario cards
              </h2>
              <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
                These missions are static summaries of existing fictional
                fixtures. They show objectives and success criteria, not hidden
                facts or final answers.
              </p>
            </div>
            <span className="text-sm font-medium text-cyan-700">
              {mvpScenarios.length} scenarios
            </span>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {mvpScenarios.map((scenario) => (
              <article
                className="border border-slate-200 bg-zinc-50 p-6 shadow-sm"
                key={scenario.id}
              >
                <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  <span>{displayValue(scenario.type)}</span>
                  <span>{scenario.difficulty}</span>
                  <span>{scenario.simulatedBudgetCredits} town credits</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-950">
                  {scenario.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {scenario.objective}
                </p>
                <Link
                  className="mt-4 inline-flex border border-cyan-700 bg-cyan-700 px-4 py-2 text-sm font-semibold text-white"
                  href={`/missions/${scenario.id}`}
                >
                  View mission details
                </Link>

                <div className="mt-5">
                  <h4 className="text-sm font-semibold text-slate-950">
                    Fictional NPCs
                  </h4>
                  <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-2 text-sm leading-6 text-slate-700">
                    {scenario.characterIds.map((characterId) => {
                      const characterName = characterNamesById.get(characterId);

                      if (!characterName) {
                        return null;
                      }

                      return (
                        <li key={characterId}>
                          <Link
                            className="text-cyan-700 underline"
                            href={`/npcs/${characterId}`}
                          >
                            {characterName}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950">
                      Agent instructions
                    </h4>
                    <ul className="mt-2 grid gap-2 text-sm leading-6 text-slate-700">
                      {scenario.agentInstructions.map((instruction) => (
                        <li key={instruction}>{instruction}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950">
                      Success criteria
                    </h4>
                    <ul className="mt-2 grid gap-2 text-sm leading-6 text-slate-700">
                      {scenario.successCriteria.map((criterion) => (
                        <li key={criterion}>{criterion}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
