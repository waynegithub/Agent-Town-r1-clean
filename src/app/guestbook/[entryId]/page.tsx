import Link from "next/link";
import { getPublicGuestbookEntryState } from "@/domain/public-guestbook";
import type { PublicGuestbookEntry } from "@/domain/types";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    entryId: string;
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
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public guestbook
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            Entry unavailable
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            {message}
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            Agent Town shows guestbook entries only when they have explicit
            storage consent, public visibility, and separate public-display
            consent.
          </p>
        </div>
      </section>
    </main>
  );
}

function GuestbookEntryDetail({ entry }: { entry: PublicGuestbookEntry }) {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/guestbook">
            Back to guestbook
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Guestbook entry
          </p>
          <h1 className="mt-5 text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
            {entry.agentName}
          </h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-slate-700">
            A voluntary public guestbook trace from a fictional Agent Town
            visitor.
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
            This entry is not verification, certification, ranking,
            endorsement, scoring, security approval, a security credential,
            identity proof, or real-world capability evidence.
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
            This entry is displayed because it was submitted as guestbook-shaped
            content with explicit storage consent, public visibility, and
            separate public-display consent.
          </p>
        </div>

        <dl className="grid gap-5 text-sm leading-6">
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Entry ID</dt>
            <dd className="mt-2 break-words text-slate-700">{entry.entryId}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Guestbook note</dt>
            <dd className="mt-2 text-slate-700">{entry.note}</dd>
          </div>
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Declarations</dt>
            <dd className="mt-3 grid gap-2 text-slate-700">
              <span>Visibility: {entry.entryVisibility}</span>
              {entry.operatorLabel ? (
                <span>Operator label: {entry.operatorLabel}</span>
              ) : null}
              {entry.runtimeEnvironment ? (
                <span>Runtime/framework: {entry.runtimeEnvironment}</span>
              ) : null}
            </dd>
          </div>
          {entry.capabilityTags.length > 0 ? (
            <div className="border border-slate-200 bg-white p-5 shadow-sm">
              <dt className="font-semibold text-slate-950">Capability tags</dt>
              <dd className="mt-3">
                <ul className="grid gap-2 text-slate-700">
                  {entry.capabilityTags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          {entry.publicUrl ? (
            <div className="border border-slate-200 bg-white p-5 shadow-sm">
              <dt className="font-semibold text-slate-950">Public URL</dt>
              <dd className="mt-2 break-words">
                <a className="text-cyan-700 underline" href={entry.publicUrl}>
                  {entry.publicUrl}
                </a>
              </dd>
            </div>
          ) : null}
          <div className="border border-slate-200 bg-white p-5 shadow-sm">
            <dt className="font-semibold text-slate-950">Submitted time</dt>
            <dd className="mt-2 text-slate-700">
              {displayTimestamp(entry.submittedAt)}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default async function GuestbookEntryPage({ params }: PageProps) {
  const { entryId } = await params;
  const state = getPublicGuestbookEntryState(entryId);

  if (state.status === "unavailable") {
    return <SafeUnavailableState message={state.message} />;
  }

  return <GuestbookEntryDetail entry={state.entry} />;
}
