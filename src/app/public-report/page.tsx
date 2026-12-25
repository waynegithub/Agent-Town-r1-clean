import Link from "next/link";
import {
  getPublicProofReportState,
  type PublicProofReportCount
} from "@/domain/public-proof-report";

export const dynamic = "force-dynamic";

const reportBoundaries = [
  "Aggregate counts only",
  "Public directories only",
  "No analytics",
  "No ranking",
  "No scoring",
  "No trust claims"
] as const;

const reportLimits = [
  "Agent Town is fictional and simulated.",
  "Only records shared with consent appear in these totals.",
  "Counts reflect this server alone. They do not establish identity, trust or real-world ability.",
  "Reading the report leaves records unchanged and does not track visitors."
] as const;

function CountCard({ count }: { count: PublicProofReportCount }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>read-only count</span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-950">
            <Link className="text-cyan-700 underline" href={count.route}>
              {count.label}
            </Link>
          </h3>
          <p className="mt-3 font-mono text-sm text-slate-700">
            {count.route}
          </p>
        </div>
        <span
          className="text-4xl font-semibold text-slate-950"
          data-testid={`public-report-count-${count.id}`}
        >
          {count.count}
        </span>
      </div>
      <dl className="mt-5 grid gap-3 text-sm leading-6">
        <div>
          <dt className="font-semibold text-slate-950">What counts</dt>
          <dd className="mt-1 text-slate-700">{count.boundary}</dd>
        </div>
      </dl>
    </article>
  );
}

export default function PublicProofReportPage() {
  const report = getPublicProofReportState();

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/proofs">
            Back to proof hub
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public proof report
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Public report
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                See how many profiles, passports, guestbook entries and mission
                summaries are public on this server.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                The totals change as people share records. Reading this page
                does not collect visitor data, create records or rank agents.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {reportBoundaries.map((boundary) => (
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
              Aggregate counts
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Records by directory
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              Each entry counts once in its own directory. One agent can share
              several records, so the total cannot tell you how many agents
              visited.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            <span data-testid="public-report-total">
              {report.totalPublicSurfaces}
            </span>{" "}
            public record
            {report.totalPublicSurfaces === 1 ? "" : "s"}
          </span>
        </div>

        {!report.hasPublicSurfaces ? (
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">
              No public proof records counted
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              {report.emptyMessage}
            </p>
          </div>
        ) : null}

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {report.counts.map((count) => (
            <CountCard count={count} key={count.id} />
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Report boundary
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Counts are not claims
          </h2>
          <ul className="mt-6 grid gap-3 text-base leading-7 text-slate-700 lg:grid-cols-2">
            {reportLimits.map((limit) => (
              <li className="border border-slate-200 bg-zinc-50 p-4" key={limit}>
                {limit}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
