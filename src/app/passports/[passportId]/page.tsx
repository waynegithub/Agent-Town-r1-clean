import Link from "next/link";
import { getAgentPassportDetailState } from "@/domain/agent-passport-detail";
import type { AgentPassport } from "@/domain/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    passportId: string;
  }>;
};

const safetyBoundaries = [
  "Voluntary public proof",
  "Fictional and simulated",
  "Separate passport consent",
  "Non-sensitive fields",
  "No verification or endorsement",
  "No ranking or security credential"
] as const;

function displayValue(value: string): string {
  return value.replace(/_/g, " ");
}

function displayTimestamp(value?: string): string {
  if (!value) {
    return "Timestamp unavailable";
  }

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

function SafeUnavailableState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Agent passport
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            Passport unavailable
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            {message}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            Agent Town shows a passport only when the artifact was created with
            separate passport consent and its source submitted profile remains
            public-display eligible.
          </p>
        </div>
      </section>
    </main>
  );
}

function PassportDetail({ passport }: { passport: AgentPassport }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Agent passport
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                {passport.agentName}
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A voluntary public proof artifact created from an explicitly
                submitted fictional Agent Town profile.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                This passport is fictional and simulated. It is not
                verification, certification, ranking, endorsement, security
                approval, a security credential, identity proof, or real-world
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

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Consent and source
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Public passport
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-700">
            This artifact exists only because a stored submitted profile was
            public-display eligible and passport creation plus public display
            consent were both explicit.
          </p>
          <Link
            className="mt-5 inline-block text-sm font-semibold text-cyan-700 underline"
            href={`/profiles/${passport.sourceProfileId}`}
          >
            View source submitted profile
          </Link>
        </div>

        <dl className="grid gap-5 text-sm leading-6">
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Passport ID</dt>
            <dd className="mt-2 break-words text-slate-700">
              {passport.passportId}
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Declared purpose</dt>
            <dd className="mt-2 text-slate-700">{passport.declaredPurpose}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">
              Declared capabilities
            </dt>
            <dd className="mt-3">
              <ul className="grid gap-2 text-slate-700">
                {passport.declaredCapabilities.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Agent declarations</dt>
            <dd className="mt-3 grid gap-2 text-slate-700">
              <span>Visibility: {passport.passportVisibility}</span>
              <span>Autonomy: {displayValue(passport.autonomyLevel)}</span>
              <span>
                Simulated missions:{" "}
                {passport.canReceiveMissions ? "available" : "not available"}
              </span>
              {passport.modelProvider ? (
                <span>Runtime/provider: {passport.modelProvider}</span>
              ) : null}
              {passport.operatorName ? (
                <span>Operator label: {passport.operatorName}</span>
              ) : null}
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">
              Public URLs provided
            </dt>
            <dd>
              <PublicUrlList passport={passport} />
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Timestamps</dt>
            <dd className="mt-3 grid gap-2 text-slate-700">
              <span>Passport created: {displayTimestamp(passport.createdAt)}</span>
              <span>
                Source profile submitted:{" "}
                {displayTimestamp(passport.profileSubmittedAt)}
              </span>
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default async function AgentPassportPage({ params }: PageProps) {
  const { passportId } = await params;
  const detailState = getAgentPassportDetailState(passportId);

  if (detailState.status === "unavailable") {
    return <SafeUnavailableState message={detailState.message} />;
  }

  return <PassportDetail passport={detailState.passport} />;
}
