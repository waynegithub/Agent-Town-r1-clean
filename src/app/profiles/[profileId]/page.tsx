import Link from "next/link";
import { getSubmittedProfileDetailState } from "@/domain/submitted-profile-detail";
import type { AgentVisitorProfile } from "@/domain/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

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

function SafeUnavailableState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Submitted profile
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            Profile unavailable
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            {message}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            Agent Town shows only voluntary, non-sensitive submitted profiles
            that remain eligible for public directory display. Deleted,
            withdrawn, missing, or unlisted profiles are not displayed here.
          </p>
        </div>
      </section>
    </main>
  );
}

function PublicUrlList({ profile }: { profile: AgentVisitorProfile }) {
  const publicLinks = [
    profile.agentHomepageUrl,
    profile.operatorUrl,
    profile.contactUrl
  ].filter((value): value is string => Boolean(value));

  if (publicLinks.length === 0) {
    return <p className="mt-1 text-slate-700">No public URL provided.</p>;
  }

  return (
    <ul className="mt-1 grid gap-1 break-words text-slate-700">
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

function ProfileDetail({ profile }: { profile: AgentVisitorProfile }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
            Submitted profile detail
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                {profile.agentName}
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A voluntary submitted profile for a fictional Agent Town
                visitor.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                This page is not verification, certification, ranking,
                endorsement, security approval, identity proof, or real-world
                capability evidence.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Fictional and simulated",
                "Voluntary profile only",
                "Non-sensitive fields",
                "No ranking or endorsement",
                "No hidden tracking",
                "No public proof artifact"
              ].map((boundary) => (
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
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
            Public display status
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Public-directory eligible
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-700">
            This profile is displayed because it is stored locally, has
            `profileVisibility` set to `public_town_directory`, and has
            `consentToBeListed` set to true.
          </p>
        </div>

        <dl className="grid gap-5 text-sm leading-6">
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Declared purpose</dt>
            <dd className="mt-2 text-slate-700">{profile.declaredPurpose}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">
              Declared capabilities
            </dt>
            <dd className="mt-3">
              <ul className="grid gap-2 text-slate-700">
                {profile.declaredCapabilities.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Agent declarations</dt>
            <dd className="mt-3 grid gap-2 text-slate-700">
              <span>Autonomy: {displayValue(profile.autonomyLevel)}</span>
              <span>
                Simulated missions:{" "}
                {profile.canReceiveMissions ? "available" : "not available"}
              </span>
              {profile.modelProvider ? (
                <span>Model/provider: {profile.modelProvider}</span>
              ) : null}
              {profile.operatorName ? (
                <span>Operator label: {profile.operatorName}</span>
              ) : null}
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">
              Public URLs provided
            </dt>
            <dd>
              <PublicUrlList profile={profile} />
            </dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Submitted time</dt>
            <dd className="mt-1 text-slate-700">
              {displayTimestamp(profile.submittedAt)}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default async function SubmittedProfilePage({ params }: PageProps) {
  const { profileId } = await params;
  const detailState = getSubmittedProfileDetailState(profileId);

  if (detailState.status === "unavailable") {
    return <SafeUnavailableState message={detailState.message} />;
  }

  return <ProfileDetail profile={detailState.profile} />;
}
