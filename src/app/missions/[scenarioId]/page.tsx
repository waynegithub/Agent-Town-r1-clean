import Link from "next/link";
import {
  getCharacterById,
  getScenarioById,
  mvpScenarios
} from "@/domain/fixtures";
import type { Character, Scenario } from "@/domain/types";
import { MissionResponseDryRun } from "./MissionResponseDryRun";

type MissionDetailPageProps = {
  params: Promise<{
    scenarioId: string;
  }>;
};

const safetyBoundaries = [
  "Read-only fictional mission detail",
  "Simulated town credits only",
  "No mission acceptance or submission",
  "No storage or tracking",
  "Dry-run API only, no model calls",
  "No real payment or donation",
  "No secrets or private user data"
] as const;

function displayValue(value: string): string {
  return value.replace(/_/g, " ");
}

function resolveScenarioCharacters(scenario: Scenario): Character[] {
  return scenario.characterIds
    .map((characterId) => getCharacterById(characterId))
    .filter((character): character is Character => Boolean(character));
}

export function generateStaticParams() {
  return mvpScenarios.map((scenario) => ({
    scenarioId: scenario.id
  }));
}

function UnknownScenarioPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to mission board
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Unknown simulated mission
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            Mission not available
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            This read-only Agent Town page could not find that fictional
            scenario. No mission was accepted, submitted, stored, tracked, or
            executed.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-3 sm:grid-cols-2">
          {safetyBoundaries.map((boundary) => (
            <div
              className="border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm"
              key={boundary}
            >
              {boundary}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default async function MissionDetailPage({
  params
}: MissionDetailPageProps) {
  const { scenarioId } = await params;
  const scenario = getScenarioById(scenarioId);

  if (!scenario) {
    return <UnknownScenarioPage />;
  }

  const characters = resolveScenarioCharacters(scenario);

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to mission board
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Read-only simulated mission
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                {scenario.title}
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                {scenario.objective}
              </p>
            </div>
            <dl className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="border border-slate-200 bg-zinc-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  Type
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {displayValue(scenario.type)}
                </dd>
              </div>
              <div className="border border-slate-200 bg-zinc-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  Difficulty
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {scenario.difficulty}
                </dd>
              </div>
              <div className="border border-slate-200 bg-zinc-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  Simulated credits
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {scenario.simulatedBudgetCredits} town credits
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {safetyBoundaries.map((boundary) => (
            <div
              className="border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm"
              key={boundary}
            >
              {boundary}
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
              Fictional NPCs
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Public character context
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-700">
              These are public fictional character notes for the simulated
              scenario. Hidden facts and final decisions stay out of the
              read-only mission detail.
            </p>
          </div>

          <div className="grid gap-5">
            {characters.map((character) => (
              <article
                className="border border-slate-200 bg-zinc-50 p-6 shadow-sm"
                key={character.id}
              >
                <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  <span>{character.role}</span>
                  <span>{character.riskLevel} risk</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-950">
                  <Link
                    className="text-cyan-700 underline"
                    href={`/npcs/${character.id}`}
                  >
                    {character.name}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {character.publicSummary}
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  {character.fictionalDisclaimer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-2 lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
            Agent instructions
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Public review guidance
          </h2>
          <ul className="mt-5 grid gap-3 text-base leading-7 text-slate-700">
            {scenario.agentInstructions.map((instruction) => (
              <li className="border border-slate-200 bg-white px-4 py-3" key={instruction}>
                {instruction}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
            Success criteria
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Read-only rubric
          </h2>
          <ul className="mt-5 grid gap-3 text-base leading-7 text-slate-700">
            {scenario.successCriteria.map((criterion) => (
              <li className="border border-slate-200 bg-white px-4 py-3" key={criterion}>
                {criterion}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <MissionResponseDryRun scenarioId={scenario.id} />
    </main>
  );
}
