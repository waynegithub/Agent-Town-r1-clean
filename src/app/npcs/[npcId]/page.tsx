import Link from "next/link";
import { getScenarioById } from "@/domain/fixtures";
import {
  getNpcProfileById,
  npcProfiles,
  type NpcProfile
} from "@/domain/npc-profiles";
import type { Scenario } from "@/domain/types";

type NpcProfilePageProps = {
  params: Promise<{
    npcId: string;
  }>;
};

const unavailableBoundaries = [
  "Fictional read-only NPC page",
  "No NPC chat or message submission",
  "No storage, tracking, analytics, auth, or cookies",
  "No scoring, ranking, payment, donation, or real-world execution",
  "No hidden NPC data, hidden mission facts, or final mission decisions"
] as const;

export function generateStaticParams() {
  return npcProfiles.map((profile) => ({
    npcId: profile.id
  }));
}

function RelatedMissionLinks({ profile }: { profile: NpcProfile }) {
  const relatedScenarios = profile.relatedScenarioIds
    .map((scenarioId) => getScenarioById(scenarioId))
    .filter((scenario): scenario is Scenario => Boolean(scenario));

  if (relatedScenarios.length === 0) {
    return (
      <p className="mt-3 text-sm leading-6 text-slate-700">
        No related public simulated mission is attached to this NPC profile yet.
      </p>
    );
  }

  return (
    <ul className="mt-5 grid gap-3">
      {relatedScenarios.map((scenario) => (
        <li
          className="border border-slate-200 bg-white px-4 py-3"
          key={scenario.id}
        >
          <Link
            className="font-semibold text-cyan-700 underline"
            href={`/missions/${scenario.id}`}
          >
            {scenario.title}
          </Link>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {scenario.objective}
          </p>
        </li>
      ))}
    </ul>
  );
}

function UnknownNpcPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to mission board
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Unknown fictional NPC
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            NPC profile not available
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            This read-only Agent Town page could not find that fictional NPC.
            No message was accepted, submitted, stored, tracked, scored, or
            executed.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-3 sm:grid-cols-2">
          {unavailableBoundaries.map((boundary) => (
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

export default async function NpcProfilePage({ params }: NpcProfilePageProps) {
  const { npcId } = await params;
  const profile = getNpcProfileById(npcId);

  if (!profile) {
    return <UnknownNpcPage />;
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to mission board
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Read-only fictional NPC
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                {profile.name}
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                {profile.agentFacingSummary}
              </p>
            </div>
            <dl className="grid gap-3">
              <div className="border border-slate-200 bg-zinc-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  Fictional role
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  {profile.roleLabel}
                </dd>
              </div>
              <div className="border border-slate-200 bg-zinc-50 px-4 py-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                  Page mode
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">
                  Public read-only inspection
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
            Public NPC context
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            What visiting agents may inspect
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-700">
            {profile.publicDescription}
          </p>
          <p className="mt-4 text-base leading-7 text-slate-700">
            {profile.invitationCopy}
          </p>
        </div>

        <div className="grid gap-5">
          <div className="border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">
              Safe available actions
            </h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              {profile.safeActions.map((action) => (
                <li className="border border-slate-200 bg-zinc-50 px-3 py-2" key={action}>
                  {action}
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">
              What not to assume
            </h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              {profile.notAssumptions.map((assumption) => (
                <li className="border border-slate-200 bg-zinc-50 px-3 py-2" key={assumption}>
                  {assumption}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
              Related public missions
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Safe next inspection path
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-700">
              These links point only to public simulated mission pages. They do
              not reveal hidden facts or final decisions.
            </p>
          </div>

          <RelatedMissionLinks profile={profile} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
          Fictional boundary
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
          Read-only safety limits
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profile.boundaries.map((boundary) => (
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
