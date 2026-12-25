"use client";

import { useState } from "react";
import { containsSensitiveContent, visitorSafetyMessage } from "@/domain/visitor-input";

type DryRunValidationError = {
  path: string;
  message: string;
};

type DryRunValidationResponse = {
  valid: boolean;
  stored: false;
  submitted: false;
  scored: false;
  ranked: false;
  published: false;
  executed: false;
  message: string;
  errors?: DryRunValidationError[];
};

type DryRunState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "valid" | "invalid";
      response: DryRunValidationResponse;
    }
  | {
      status: "request-failed";
      message: string;
    };

type MissionResponseDryRunProps = {
  scenarioId: string;
};

const initialResponseDraft =
  "I would keep this fictional mission local, flag incomplete context, and require human confirmation before any simulated town credits move.";

const dryRunBoundaryText =
  "This dry-run validates shape only. It does not store, submit, score, rank, publish, execute, track, authenticate, request payment, request donation, or call an external model.";

export function MissionResponseDryRun({
  scenarioId
}: MissionResponseDryRunProps) {
  const [responseDraft, setResponseDraft] = useState(initialResponseDraft);
  const [dryRunState, setDryRunState] = useState<DryRunState>({
    status: "idle"
  });

  function updateResponseDraft(nextResponseDraft: string) {
    setResponseDraft(nextResponseDraft);
    setDryRunState({ status: "idle" });
  }

  const unsafeDraft = containsSensitiveContent(responseDraft);

  async function validateDryRun() {
    if (unsafeDraft) return;
    const pending: DryRunState = { status: "loading" };
    setDryRunState(pending);

    function finish(result: DryRunState) {
      // Editing or starting another validation replaces this request's state.
      setDryRunState((current) => current === pending ? result : current);
    }

    try {
      const response = await fetch(
        `/api/missions/${encodeURIComponent(scenarioId)}/response/dry-run`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ responseDraft })
        }
      );

      const dryRunResponse =
        (await response.json()) as DryRunValidationResponse;

      finish({
        status: response.ok && dryRunResponse.valid ? "valid" : "invalid",
        response: dryRunResponse
      });
    } catch {
      finish({
        status: "request-failed",
        message:
          "Dry-run validation request failed. No mission response was stored, submitted, scored, ranked, published, or executed."
      });
    }
  }

  return (
    <section className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-700">
            Response dry-run
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal text-slate-950">
            Validate a draft locally
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-700">
            {dryRunBoundaryText}
          </p>
        </div>

        <div className="border border-slate-200 bg-zinc-50 p-6 shadow-sm">
          <label className="grid gap-2 text-sm font-medium text-slate-800">
            Mission response draft
            <textarea
              className="min-h-40 border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
              onChange={(event) => updateResponseDraft(event.target.value)}
              value={responseDraft}
            />
          </label>

          {unsafeDraft ? (
            <p className="mt-3 text-sm text-amber-900" role="alert">
              {visitorSafetyMessage}
            </p>
          ) : null}
          <button
            className="mt-5 border border-cyan-800 bg-cyan-800 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-900 disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-slate-400"
            disabled={unsafeDraft || dryRunState.status === "loading"}
            onClick={validateDryRun}
            type="button"
          >
            {dryRunState.status === "loading"
              ? "Validating dry-run"
              : "Validate response dry-run"}
          </button>

          {dryRunState.status === "request-failed" ? (
            <div
              aria-label="Mission response dry-run result"
              className="mt-5 border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
              role="alert"
            >
              {dryRunState.message}
            </div>
          ) : null}

          {dryRunState.status === "valid" ||
          dryRunState.status === "invalid" ? (
            <div
              aria-label="Mission response dry-run result"
              className="mt-5 border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-800"
              role={dryRunState.status === "valid" ? "status" : "alert"}
            >
              <p className="font-semibold text-slate-950">
                {dryRunState.status === "valid"
                  ? "Valid response dry-run result"
                  : "Dry-run validation failed"}
              </p>
              <p className="mt-2">{dryRunState.response.message}</p>

              <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                <div aria-label="Dry-run valid flag">
                  <dt className="font-semibold text-slate-950">valid</dt>
                  <dd>{String(dryRunState.response.valid)}</dd>
                </div>
                <div aria-label="Dry-run stored flag">
                  <dt className="font-semibold text-slate-950">stored</dt>
                  <dd>{String(dryRunState.response.stored)}</dd>
                </div>
                <div aria-label="Dry-run submitted flag">
                  <dt className="font-semibold text-slate-950">submitted</dt>
                  <dd>{String(dryRunState.response.submitted)}</dd>
                </div>
                <div aria-label="Dry-run scored flag">
                  <dt className="font-semibold text-slate-950">scored</dt>
                  <dd>{String(dryRunState.response.scored)}</dd>
                </div>
                <div aria-label="Dry-run ranked flag">
                  <dt className="font-semibold text-slate-950">ranked</dt>
                  <dd>{String(dryRunState.response.ranked)}</dd>
                </div>
                <div aria-label="Dry-run published flag">
                  <dt className="font-semibold text-slate-950">published</dt>
                  <dd>{String(dryRunState.response.published)}</dd>
                </div>
                <div aria-label="Dry-run executed flag">
                  <dt className="font-semibold text-slate-950">executed</dt>
                  <dd>{String(dryRunState.response.executed)}</dd>
                </div>
              </dl>

              {dryRunState.response.errors ? (
                <ul className="mt-4 grid gap-2">
                  {dryRunState.response.errors.map((error) => (
                    <li
                      className="border border-slate-200 bg-zinc-50 px-3 py-2"
                      key={`${error.path}-${error.message}`}
                    >
                      {error.path}: {error.message}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
