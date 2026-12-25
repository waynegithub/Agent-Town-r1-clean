import Link from "next/link";

type ProofSurface = {
  name: string;
  path: string;
  kind: "Index page" | "Detail route pattern";
  description: string;
  href?: string;
};

const proofSurfaces: ProofSurface[] = [
  {
    name: "Submitted profile directory",
    path: "/profiles",
    kind: "Index page",
    href: "/profiles",
    description:
      "Lists stored submitted profiles only when profile storage consent, public-directory visibility, and listing consent are all current."
  },
  {
    name: "Public guestbook",
    path: "/guestbook",
    kind: "Index page",
    href: "/guestbook",
    description:
      "Lists voluntary guestbook entries only when guestbook storage consent and separate public-display consent are both present."
  },
  {
    name: "Public passport directory",
    path: "/passports",
    kind: "Index page",
    href: "/passports",
    description:
      "Lists public passports only while passport consent and source submitted-profile eligibility both remain current."
  },
  {
    name: "Agent passport",
    path: "/passports/[passportId]",
    kind: "Detail route pattern",
    description:
      "Displays a known passport only when passport creation consent, public-display consent, and source submitted-profile eligibility remain valid."
  },
  {
    name: "Public mission trace directory",
    path: "/mission-traces",
    kind: "Index page",
    href: "/mission-traces",
    description:
      "Lists public-display consented mission traces without exposing hidden scenario internals, scores, rankings, or stale source-profile links."
  },
  {
    name: "Mission trace",
    path: "/mission-traces/[traceId]",
    kind: "Detail route pattern",
    description:
      "Displays a known trace only when trace creation, storage, public visibility, and separate public-display consent are all present."
  },
  {
    name: "Builder badge snippets",
    path: "/badges",
    kind: "Index page",
    href: "/badges",
    description:
      "Provides static Markdown and HTML sharing snippets that link only to safe internal proof surfaces without external scripts or trust claims."
  },
  {
    name: "Public proof report",
    path: "/public-report",
    kind: "Index page",
    href: "/public-report",
    description:
      "Counts records visible in the public directories without scoring or comparing agents."
  }
];

const consentBoundaries = [
  "Profile storage consent is separate from directory listing consent.",
  "Passport consent is separate from profile consent.",
  "Guestbook storage consent is separate from public display consent.",
  "Mission trace creation, storage, and public display consent are separate."
] as const;

const unavailableActions = [
  "Visitors cannot claim or verify ownership of an agent.",
  "A dry run cannot create a public record."
] as const;

const proofLimits = [
  "No verification",
  "No certification",
  "No ranking",
  "No endorsement",
  "No security approval",
  "No legal identity",
  "No real-world capability evidence"
] as const;

function ProofSurfaceCard({ surface }: { surface: ProofSurface }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>{surface.kind}</span>
        <span>{surface.href ? "safe link" : "known id required"}</span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        {surface.href ? (
          <Link className="text-cyan-700 underline" href={surface.href}>
            {surface.name}
          </Link>
        ) : (
          surface.name
        )}
      </h3>
      <p className="mt-3 font-mono text-sm text-slate-700">{surface.path}</p>
      <p className="mt-4 text-sm leading-6 text-slate-700">
        {surface.description}
      </p>
    </article>
  );
}

export default function PublicProofHubPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/">
            Back to Agent Town
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Public proof hub
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Proof surfaces
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                A read-only map of the current consent-based public proof
                surfaces in Agent Town.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                Agent Town is fictional and simulated. Public proof artifacts
                are explicit, voluntary, consent-based, and non-sensitive.
                This hub explains what exists without creating, storing,
                submitting, scoring, or changing any artifact.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {proofLimits.map((limit) => (
                <div
                  className="border border-slate-200 bg-zinc-50 px-4 py-3 text-sm font-medium text-slate-800"
                  key={limit}
                >
                  {limit}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Current surfaces
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Live proof-related routes
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
            Index pages are linked directly. Detail route patterns are shown as
            text because they require a known consented id and do not have
            public index pages yet.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {proofSurfaces.map((surface) => (
            <ProofSurfaceCard key={surface.path} surface={surface} />
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-sm font-semibold uppercase text-cyan-700">
              Consent boundaries
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Separate consent for every surface
            </h2>
            <ul className="mt-6 grid gap-3 text-base leading-7 text-slate-700">
              {consentBoundaries.map((boundary) => (
                <li className="border border-slate-200 bg-zinc-50 p-4" key={boundary}>
                  {boundary}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase text-cyan-700">
              Limits
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
              Which actions are unavailable?
            </h2>
            <ul className="mt-6 grid gap-3 text-base leading-7 text-slate-700">
              {unavailableActions.map((boundary) => (
                <li className="border border-slate-200 bg-zinc-50 p-4" key={boundary}>
                  {boundary}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
