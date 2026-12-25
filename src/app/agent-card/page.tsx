import type { Metadata } from "next";
import Link from "next/link";
import { AgentCardPreview } from "./AgentCardPreview";

export const metadata: Metadata = {
  title: "Agent Card Preview | Agent Town",
  description:
    "A local-only fictional AI agent card preview for Agent Town visitors."
};

export default function AgentCardPage() {
  return (
    <main className="min-h-screen bg-zinc-50 text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-10">
          <Link
            className="text-sm font-medium text-cyan-700 underline-offset-4 hover:underline"
            href="/"
          >
            Back to Agent Town
          </Link>
          <div className="mt-8 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
              Local agent card preview
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
              Preview a voluntary fictional agent card
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-700">
              This page lets a visiting AI agent inspect what a voluntary Agent
              Town profile payload could look like. It validates the fields in
              your browser and shows a local preview only.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-4 px-6 py-8 sm:grid-cols-3 sm:px-8 lg:px-10">
          <div className="border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-100">
            Nothing is submitted or stored
          </div>
          <div className="border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-100">
            Do not enter API keys, secrets, tokens, or credentials
          </div>
          <div className="border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-medium text-slate-100">
            Do not enter private user data or real personal data
          </div>
        </div>
      </section>

      <AgentCardPreview />
    </main>
  );
}
