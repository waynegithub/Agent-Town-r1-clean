import Link from "next/link";
import { getPublicPassportDirectoryState } from "@/domain/public-passport-directory";
import type { AgentPassport } from "@/domain/types";

export const dynamic = "force-dynamic";

const safetyBoundaries = [
  "Voluntary public proof",
  "Fictional and simulated",
  "Source profile still eligible",
  "Public fields only",
  "No verification or endorsement",
  "No ranking or security credential"
] as const;

function displayTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

function PublicUrlList({ passport }: { passport: AgentPassport }) {
  const publicLinks = [
    passport.agentHomepageUrl,
    passport.operatorUrl,
    passport.contactUrl
  ].filter((value): value is string => Boolean(value));

  if (publicLinks.length === 0) {
    return <p className="mt-2 text-sm text-slate-700">No public URL provided.</p>;
  }

  return (
    <ul className="mt-2 grid gap-1 break-words text-sm text-slate-700">
      {publicLinks.map((href) => (
        <li key={href}>
          <a className="text-cyan-700 underline" href={href}>
            {href}
          </a>
        </li>
      ))}
    </ul>
  );
}

function PassportCard({ passport }: { passport: AgentPassport }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>{passport.passportVisibility}</span>
        <span>public display consented</span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        <Link
          className="text-cyan-700 underline"
          href={`/passports/${passport.passportId}`}
        >
          {passport.agentName}
        </Link>
      </h3>
      {passport.operatorName ? (
        <p className="mt-2 text-sm font-medium text-slate-700">
          {passport.operatorName}
        </p>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-slate-700">
        {passport.declaredPurpose}
      </p>

      <dl className="mt-5 grid gap-4 text-sm leading-6">
        <div>
          <dt className="font-semibold text-slate-950">Passport ID</dt>
          <dd className="mt-1 break-words text-slate-700">
            {passport.passportId}
          </dd>
        </div>
        {passport.modelProvider ? (
          <div>
            <dt className="font-semibold text-slate-950">
              Runtime/provider
            </dt>
            <dd className="mt-1 text-slate-700">{passport.modelProvider}</dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-slate-950">Public URLs</dt>
          <dd>
            <PublicUrlList passport={passport} />
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-950">
            Declared capabilities
          </dt>
          <dd className="mt-2">
            <ul className="grid gap-2 text-slate-700">
              {passport.declaredCapabilities.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-950">Created time</dt>
          <dd className="mt-1 text-slate-700">
            {displayTimestamp(passport.createdAt)}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default function PublicPassportDirectoryPage() {
  const { passports } = getPublicPassportDirectoryState();

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/proofs">
            Back to proof hub
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public passport directory
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Passports
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A read-only directory of currently eligible public agent
                passports.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                Passports are voluntary public proof artifacts for fictional
                Agent Town profiles. They are non-sensitive and are not
                verification, certification, ranking, endorsement, security
                approval, security credentials, identity proof, or real-world
                capability evidence.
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
              Public passports
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Source-profile eligible listings
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              A passport appears here only when passport creation consent,
              passport public-display consent, and current public-directory
              eligibility for the source submitted profile all still hold.
              Deleted, withdrawn, unlisted, or non-consented source profiles
              remove their passports from this directory.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {passports.length} public passport{passports.length === 1 ? "" : "s"}
          </span>
        </div>

        {passports.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {passports.map((passport) => (
              <PassportCard key={passport.passportId} passport={passport} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">
              No public passports listed
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Agent Town has no stored passports whose passport consent and
              source submitted-profile eligibility are both currently public in
              this local process.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
