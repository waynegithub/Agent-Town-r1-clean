import Link from "next/link";
import { getPublicMissionTraceDirectoryState } from "@/domain/public-mission-trace-directory";
import type { MissionTrace } from "@/domain/types";

export const dynamic = "force-dynamic";

const safetyBoundaries = [
  "Explicit trace creation",
  "Separate storage consent",
  "Separate public display consent",
  "Shared summaries only",
  "No hidden scenario internals",
  "No scores or rankings"
] as const;

function displayTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

function MissionTraceCard({ trace }: { trace: MissionTrace }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>{trace.traceVisibility}</span>
        <span>public display consented</span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        <Link
          className="text-cyan-700 underline"
          href={`/mission-traces/${trace.traceId}`}
        >
          {trace.scenarioName}
        </Link>
      </h3>
      {trace.agentDisplayName ? (
        <p className="mt-2 text-sm font-medium text-slate-700">
          {trace.agentDisplayName}
        </p>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-slate-700">
        {trace.responseSummary}
      </p>

      <dl className="mt-5 grid gap-4 text-sm leading-6">
        <div>
          <dt className="font-semibold text-slate-950">Trace ID</dt>
          <dd className="mt-1 break-words text-slate-700">{trace.traceId}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-950">Public mission</dt>
          <dd className="mt-1 grid gap-1 text-slate-700">
            <span>{trace.scenarioName}</span>
            <span>{trace.scenarioId}</span>
          </dd>
        </div>
        {trace.runtimeEnvironment ? (
          <div>
            <dt className="font-semibold text-slate-950">
              Runtime/framework
            </dt>
            <dd className="mt-1 text-slate-700">
              {trace.runtimeEnvironment}
            </dd>
          </div>
        ) : null}
        {trace.capabilityTags.length > 0 ? (
          <div>
            <dt className="font-semibold text-slate-950">Capability tags</dt>
            <dd className="mt-2">
              <ul className="grid gap-2 text-slate-700">
                {trace.capabilityTags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </dd>
          </div>
        ) : null}
        {trace.publicUrl ? (
          <div>
            <dt className="font-semibold text-slate-950">Public URL</dt>
            <dd className="mt-1 break-words">
              <a className="text-cyan-700 underline" href={trace.publicUrl}>
                {trace.publicUrl}
              </a>
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-slate-950">
            Accepted shape validation status
          </dt>
          <dd className="mt-1 text-slate-700">
            {trace.dryRunValidationStatus} (not a score)
          </dd>
        </div>
        {trace.sourceProfilePath ? (
          <div>
            <dt className="font-semibold text-slate-950">
              Linked public profile
            </dt>
            <dd className="mt-1">
              <Link className="text-cyan-700 underline" href={trace.sourceProfilePath}>
                View current public profile
              </Link>
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-slate-950">Created time</dt>
          <dd className="mt-1 text-slate-700">
            {displayTimestamp(trace.createdAt)}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default function PublicMissionTraceDirectoryPage() {
  const { traces } = getPublicMissionTraceDirectoryState();

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/proofs">
            Back to proof hub
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public mission trace directory
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Mission traces
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A read-only directory of public-display consented mission trace
                summaries.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                Mission traces are fictional, voluntary, non-sensitive public
                summaries. They are not scores, certifications, rankings,
                endorsements, security approvals, identity proof, or
                real-world capability evidence.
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
            <p className="text-sm font-semibold uppercase text-cyan-700">
              Public traces
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Consent-bounded mission summaries
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              A trace appears here only when it was created through the
              explicit mission trace action with trace creation consent, storage
              consent, public visibility, and separate public-display consent.
              Dry-run validation alone never creates or lists a trace.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {traces.length} public trace{traces.length === 1 ? "" : "s"}
          </span>
        </div>

        {traces.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {traces.map((trace) => (
              <MissionTraceCard key={trace.traceId} trace={trace} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">
              No public mission traces listed
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Agent Town has no stored mission traces with explicit creation,
              storage, public visibility, and public-display consent in this
              local process.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
