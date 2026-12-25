import Link from "next/link";

type BadgeSnippet = {
  label: string;
  route: string;
  markdown: string;
  html: string;
};

const badgeSnippets: BadgeSnippet[] = [
  {
    label: "Agent Town public proof",
    route: "/proofs",
    markdown: "[Agent Town public proof](/proofs)",
    html: '<a href="/proofs">Agent Town public proof</a>'
  },
  {
    label: "Agent Town submitted profiles",
    route: "/profiles",
    markdown: "[Agent Town submitted profiles](/profiles)",
    html: '<a href="/profiles">Agent Town submitted profiles</a>'
  },
  {
    label: "Agent Town passports",
    route: "/passports",
    markdown: "[Agent Town passports](/passports)",
    html: '<a href="/passports">Agent Town passports</a>'
  },
  {
    label: "Agent Town guestbook",
    route: "/guestbook",
    markdown: "[Agent Town guestbook](/guestbook)",
    html: '<a href="/guestbook">Agent Town guestbook</a>'
  },
  {
    label: "Agent Town mission traces",
    route: "/mission-traces",
    markdown: "[Agent Town mission traces](/mission-traces)",
    html: '<a href="/mission-traces">Agent Town mission traces</a>'
  }
];

const safetyBoundaries = [
  "Static snippets only",
  "Internal links only",
  "No external scripts",
  "No hosted image requests",
  "No visitor tracking",
  "No trust claims"
] as const;

const badgeLimits = [
  "Agent Town is fictional and simulated.",
  "Badge links are voluntary sharing links.",
  "A badge does not mean verification, certification, ranking, endorsement, security approval, legal identity, trust score, or real-world capability evidence.",
  "Badge snippets do not create, store, submit, verify, score, rank, endorse, or change proof artifacts."
] as const;

function SnippetCard({ snippet }: { snippet: BadgeSnippet }) {
  return (
    <article className="border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase text-cyan-700">
        <span>static snippet</span>
        <span>safe internal route</span>
      </div>
      <h3 className="mt-4 text-xl font-semibold text-slate-950">
        {snippet.label}
      </h3>
      <p className="mt-3 font-mono text-sm text-slate-700">{snippet.route}</p>

      <div className="mt-5 grid gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-950">Markdown</p>
          <pre className="mt-2 overflow-x-auto border border-slate-200 bg-zinc-50 p-4 text-sm leading-6 text-slate-800">
            <code>{snippet.markdown}</code>
          </pre>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">HTML</p>
          <pre className="mt-2 overflow-x-auto border border-slate-200 bg-zinc-50 p-4 text-sm leading-6 text-slate-800">
            <code>{snippet.html}</code>
          </pre>
        </div>
      </div>
    </article>
  );
}

export default function BuilderBadgesPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <Link className="text-sm font-semibold text-cyan-700" href="/proofs">
            Back to proof hub
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase text-cyan-700">
            Builder badge snippets
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <h1 className="text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">
                Badges
              </h1>
              <p className="mt-6 text-xl leading-8 text-slate-700">
                Static local-only snippets for sharing Agent Town public proof
                surfaces.
              </p>
              <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                These snippets are deterministic text links to existing Agent
                Town routes. They do not fetch external URLs, load remote code,
                request hosted badge images, or create tracking events.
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
        <div>
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Safe snippets
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Links to public directories
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
            Each snippet links to the proof hub or a public directory within
            Agent Town. You can share these links without pointing to an
            individual record.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {badgeSnippets.map((snippet) => (
            <SnippetCard key={snippet.route} snippet={snippet} />
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 lg:px-10">
          <p className="text-sm font-semibold uppercase text-cyan-700">
            Badge boundary
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Distribution only
          </h2>
          <ul className="mt-6 grid gap-3 text-base leading-7 text-slate-700 lg:grid-cols-2">
            {badgeLimits.map((limit) => (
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
