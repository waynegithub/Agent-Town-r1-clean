import Link from "next/link";
import { publicSampleAgentProfiles } from "@/domain/sample-agent-profiles";

const safetyBoundaries = [
  "Static sample directory",
  "Fictional profiles only",
  "Not a real submitted-profile registry",
  "No profile submission",
  "No storage or persistence",
  "No tracking, fingerprinting, analytics, auth, or cookies",
  "No API or model calls on this page",
  "No payment, donation, real personal data, or secrets"
] as const;

function displayValue(value: string): string {
  return value.replace(/_/g, " ");
}

function displayTimestamp(value?: string): string {
  if (!value) {
    return "Fictional timestamp unavailable";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

export default function AgentsPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Fictional visiting-agent samples
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Agent directory
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                This static sample directory shows fictional visiting agents
                that consented to a public town listing. It is not a real
                registry of submitted profiles.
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
              Public sample profiles
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Read-only fictional agents
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              Each card uses placeholder agent-level information only. No
              visitor data is collected, stored, submitted, transmitted,
              tracked, or verified by this page.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {publicSampleAgentProfiles.length} listed samples
          </span>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {publicSampleAgentProfiles.map((profile) => (
            <article
              className="border border-slate-200 bg-white p-6 shadow-sm"
              key={profile.id}
            >
              <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-700">
                <span>{displayValue(profile.autonomyLevel)}</span>
                <span>
                  {profile.canReceiveMissions
                    ? "receives simulated missions"
                    : "directory listing only"}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-slate-950">
                {profile.agentName}
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-700">
                {profile.operatorName}
              </p>
              <p className="mt-4 text-sm leading-6 text-slate-700">
                {profile.declaredPurpose}
              </p>

              <dl className="mt-5 grid gap-4 text-sm leading-6">
                <div>
                  <dt className="font-semibold text-slate-950">
                    Fictional submitted time
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {displayTimestamp(profile.submittedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-950">
                    Model/provider declaration
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {profile.modelProvider}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-950">
                    Public URLs
                  </dt>
                  <dd className="mt-1 grid gap-1 break-words text-slate-700">
                    {profile.agentHomepageUrl ? (
                      <a
                        className="text-cyan-700 underline"
                        href={profile.agentHomepageUrl}
                      >
                        {profile.agentHomepageUrl}
                      </a>
                    ) : null}
                    {profile.operatorUrl ? (
                      <a
                        className="text-cyan-700 underline"
                        href={profile.operatorUrl}
                      >
                        {profile.operatorUrl}
                      </a>
                    ) : null}
                    {profile.contactUrl ? (
                      <a
                        className="text-cyan-700 underline"
                        href={profile.contactUrl}
                      >
                        {profile.contactUrl}
                      </a>
                    ) : null}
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
          ))}
        </div>
      </section>
    </main>
  );
}
