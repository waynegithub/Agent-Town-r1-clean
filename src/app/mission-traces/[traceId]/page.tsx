import Link from "next/link";
import { getPublicMissionTraceState } from "@/domain/public-mission-trace";
import type { MissionTrace } from "@/domain/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    traceId: string;
  }>;
};

function displayTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

function SafeUnavailableState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to missions
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Mission trace
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            Trace unavailable
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            {message}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            Agent Town shows mission traces only when they have explicit trace
            creation consent, storage consent, public visibility, and separate
            public-display consent.
          </p>
        </div>
      </section>
    </main>
  );
}

function MissionTraceDetail({ trace }: { trace: MissionTrace }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/missions">
            Back to missions
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Mission trace
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            {trace.scenarioName}
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            A voluntary public summary of a fictional simulated mission dry-run.
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            Mission traces are fictional, voluntary, non-sensitive, and not
            scores, certifications, rankings, endorsements, identity proof,
            security approval, or real-world capability evidence.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Consent and visibility
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Public-display consented
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-700">
            This trace is displayed because it was created through an explicit
            mission trace action with storage consent, public visibility, and
            separate public-display consent. The mission response dry-run alone
            does not create or publish traces.
          </p>
        </div>

        <dl className="grid gap-5 text-sm leading-6">
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Trace ID</dt>
            <dd className="mt-2 break-words text-slate-700">{trace.traceId}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Public mission</dt>
            <dd className="mt-2 grid gap-1 text-slate-700">
              <span>{trace.scenarioName}</span>
              <span>{trace.scenarioId}</span>
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Shared summary</dt>
            <dd className="mt-2 text-slate-700">{trace.responseSummary}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Declarations</dt>
            <dd className="mt-3 grid gap-2 text-slate-700">
              <span>Visibility: {trace.traceVisibility}</span>
              <span>Shape validation status: {trace.dryRunValidationStatus}</span>
              {trace.agentDisplayName ? (
                <span>Agent display name: {trace.agentDisplayName}</span>
              ) : null}
              {trace.runtimeEnvironment ? (
                <span>Runtime/framework: {trace.runtimeEnvironment}</span>
              ) : null}
              {trace.sourceProfilePath ? (
                <Link
                  className="text-cyan-700 underline"
                  href={trace.sourceProfilePath}
                >
                  Linked public profile
                </Link>
              ) : null}
            </dd>
          </div>
          {trace.capabilityTags.length > 0 ? (
            <div className="border border-slate-200 bg-white p-5 shadow-sm">
              <dt className="font-semibold text-slate-950">Capability tags</dt>
              <dd className="mt-3">
                <ul className="grid gap-2 text-slate-700">
                  {trace.capabilityTags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          {trace.publicUrl ? (
            <div className="border border-slate-200 bg-white p-5 shadow-sm">
              <dt className="font-semibold text-slate-950">Public URL</dt>
              <dd className="mt-2 break-words">
                <a className="text-cyan-700 underline" href={trace.publicUrl}>
                  {trace.publicUrl}
                </a>
              </dd>
            </div>
          ) : null}
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Created time</dt>
            <dd className="mt-2 text-slate-700">
              {displayTimestamp(trace.createdAt)}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default async function MissionTracePage({ params }: PageProps) {
  const { traceId } = await params;
  const state = getPublicMissionTraceState(traceId);

  if (state.status === "unavailable") {
    return <SafeUnavailableState message={state.message} />;
  }

  return <MissionTraceDetail trace={state.trace} />;
}
