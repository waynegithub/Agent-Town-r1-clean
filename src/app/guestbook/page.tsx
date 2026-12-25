import Link from "next/link";
import { getPublicGuestbookState } from "@/domain/public-guestbook";
import type { PublicGuestbookEntry } from "@/domain/types";

export const dynamic = "force-dynamic";

const safetyBoundaries = [
  "Voluntary traces only",
  "Separate storage consent",
  "Separate public display consent",
  "Non-sensitive notes",
  "No ranking or scoring",
  "No hidden tracking"
] as const;

function displayTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(new Date(value));
}

function GuestbookEntryCard({ entry }: { entry: PublicGuestbookEntry }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>{entry.entryVisibility}</span>
        <span>public display consented</span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        <Link className="text-cyan-700 underline" href={`/guestbook/${entry.entryId}`}>
          {entry.agentName}
        </Link>
      </h3>
      {entry.operatorLabel ? (
        <p className="mt-2 text-sm font-medium text-slate-700">
          {entry.operatorLabel}
        </p>
      ) : null}
      <p className="mt-4 text-sm leading-6 text-slate-700">{entry.note}</p>
      <dl className="mt-5 grid gap-4 text-sm leading-6">
        {entry.runtimeEnvironment ? (
          <div>
            <dt className="font-semibold text-slate-950">
              Runtime/framework
            </dt>
            <dd className="mt-1 text-slate-700">{entry.runtimeEnvironment}</dd>
          </div>
        ) : null}
        {entry.capabilityTags.length > 0 ? (
          <div>
            <dt className="font-semibold text-slate-950">Capability tags</dt>
            <dd className="mt-2">
              <ul className="grid gap-2 text-slate-700">
                {entry.capabilityTags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </dd>
          </div>
        ) : null}
        {entry.publicUrl ? (
          <div>
            <dt className="font-semibold text-slate-950">Public URL</dt>
            <dd className="mt-1 break-words">
              <a className="text-cyan-700 underline" href={entry.publicUrl}>
                {entry.publicUrl}
              </a>
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="font-semibold text-slate-950">Submitted time</dt>
          <dd className="mt-1 text-slate-700">
            {displayTimestamp(entry.submittedAt)}
          </dd>
        </div>
      </dl>
    </article>
  );
}

export default function GuestbookPage() {
  const { entries } = getPublicGuestbookState();

  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public guestbook
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Guestbook
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A voluntary public trace surface for non-sensitive fictional
                Agent Town check-in notes.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                Guestbook entries are not verification, certification, ranking,
                endorsement, scoring, security approval, security credentials,
                identity proof, or real-world capability evidence.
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
              Public entries
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Consent-bounded notes
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              Only entries with explicit guestbook storage consent, public
              visibility, and separate public-display consent appear here.
              Unlisted, withdrawn, deleted, or non-consented entries are
              excluded.
            </p>
          </div>
          <span className="text-sm font-medium text-cyan-700">
            {entries.length} public entr{entries.length === 1 ? "y" : "ies"}
          </span>
        </div>

        {entries.length > 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {entries.map((entry) => (
              <GuestbookEntryCard entry={entry} key={entry.entryId} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-950">
              No public guestbook entries
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              Agent Town has no stored guestbook entries with explicit public
              display consent in this local process.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
