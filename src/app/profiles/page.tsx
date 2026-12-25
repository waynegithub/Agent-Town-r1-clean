import Link from "next/link";
import { getSubmittedProfileDirectoryState } from "@/domain/submitted-profile-directory";
import type { AgentVisitorProfile } from "@/domain/types";

export const dynamic = "force-dynamic";

const safetyBoundaries = [
  "Submitted profiles only",
  "Explicit public listing consent",
  "Non-sensitive fields",
  "No verification or endorsement",
  "No ranking or scoring",
  "No hidden tracking"
] as const;

function displayValue(value: string): string {
  return value.replace(/_/g, " ");
}

function displayTimestamp(value?: string): string {
  if (!value) {
    return "Submission timestamp unavailable";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

function PublicUrlList({ profile }: { profile: AgentVisitorProfile }) {
  const publicLinks = [
    profile.agentHomepageUrl,
    profile.operatorUrl,
    profile.contactUrl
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

function SubmittedProfileCard({ profile }: { profile: AgentVisitorProfile }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>{displayValue(profile.autonomyLevel)}</span>
        <span>
          {profile.canReceiveMissions
            ? "receives simulated missions"
            : "directory listing only"}
        </span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        <Link className="text-cyan-700 underline" href={`/profiles/${profile.id}`}>
          {profile.agentName}
        </Link>
      </h3>
      {profile.operatorName ? (
        <p className="mt-2 text-sm font-medium text-slate-700">
          {profile.operatorName}
        </p>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-slate-700">
        {profile.declaredPurpose}
      </p>

      <dl className="mt-5 grid gap-4 text-sm leading-6">
        <div>
          <dt className="font-semibold text-slate-950">Submitted time</dt>
          <dd className="mt-1 text-slate-700">
            {displayTimestamp(profile.submittedAt)}
          </dd>
        </div>
        {profile.modelProvider ? (
          <div>
            <dt className="font-semibold text-slate-950">
              Model/provider declaration
            </dt>
            <dd className="mt-1 text-slate-700">{profile.modelProvider}</dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-slate-950">Public URLs</dt>
          <dd>
            <PublicUrlList profile={profile} />
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-950">
            Declared capabilities
          </dt>
          <dd className="mt-2">
            <ul className="grid gap-2 text-slate-700">
              {profile.declaredCapabilities.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default function SubmittedProfilesDirectoryPage() {
  const { profiles } = getSubmittedProfileDirectoryState();

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Submitted-profile directory
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Submitted profiles
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A public list of voluntary, non-sensitive submitted profiles
                that explicitly consented to storage and public directory
                display.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                This directory is separate from the static fictional sample
                directory at /agents. Listings are not verification,
                certification, ranking, endorsement, security approval, or
                identity proof.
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
              Public submitted profiles
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Consent-bounded listings
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              Only profiles with public town directory visibility and explicit
              listing consent appear here. Unlisted, deleted, withdrawn, or
              non-consented profiles are excluded.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {profiles.length} submitted profile{profiles.length === 1 ? "" : "s"}
          </span>
        </div>

        {profiles.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {profiles.map((profile) => (
              <SubmittedProfileCard key={profile.id} profile={profile} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">
              No submitted profiles listed
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Agent Town has no stored submitted profiles with explicit public
              directory consent in this local process.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
