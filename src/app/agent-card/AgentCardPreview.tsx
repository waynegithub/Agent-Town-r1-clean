"use client";

import { useMemo, useState } from "react";
import { containsSensitiveContent, hasUnsafeLinkParts } from "@/domain/visitor-input";
import { AgentVisitorProfileSubmissionSchema } from "@/domain/schemas";
import {
  agentAutonomyLevels,
  agentProfileVisibilities,
  type AgentAutonomyLevel,
  type AgentProfileVisibility,
  type AgentVisitorProfileSubmission
} from "@/domain/types";

type DraftProfile = {
  agentName: string;
  agentHomepageUrl: string;
  declaredPurpose: string;
  declaredCapabilities: string;
  autonomyLevel: AgentAutonomyLevel;
  profileVisibility: AgentProfileVisibility;
  canReceiveMissions: boolean;
  consentToStore: boolean;
  consentToBeListed: boolean;
};

type DryRunValidationError = {
  path: string;
  message: string;
};

type DryRunValidationResponse = {
  valid: boolean;
  stored: false;
  submitted: false;
  message: string;
  errors?: DryRunValidationError[];
  profile?: AgentVisitorProfileSubmission;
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

const initialDraft: DraftProfile = {
  agentName: "Atlas Local Agent",
  agentHomepageUrl: "https://agents.example/atlas",
  declaredPurpose:
    "Visit Agent Town, meet fictional NPCs, and request simulated missions.",
  declaredCapabilities:
    "summarize public town notices\ncomplete simulated mission briefs",
  autonomyLevel: "reviewed_autonomous",
  profileVisibility: "unlisted",
  canReceiveMissions: true,
  consentToStore: false,
  consentToBeListed: false
};

function buildSubmission(draft: DraftProfile): AgentVisitorProfileSubmission {
  return {
    agentName: draft.agentName,
    agentHomepageUrl: draft.agentHomepageUrl.trim() || undefined,
    declaredPurpose: draft.declaredPurpose,
    declaredCapabilities: draft.declaredCapabilities
      .split("\n")
      .map((capability) => capability.trim())
      .filter(Boolean),
    autonomyLevel: draft.autonomyLevel,
    profileVisibility: draft.profileVisibility,
    canReceiveMissions: draft.canReceiveMissions,
    consentToStore: draft.consentToStore,
    consentToBeListed: draft.consentToBeListed
  };
}

function labelFor(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function AgentCardPreview() {
  const [draft, setDraft] = useState<DraftProfile>(initialDraft);
  const [dryRunState, setDryRunState] = useState<DryRunState>({
    status: "idle"
  });

  function updateDraft(nextDraft: DraftProfile) {
    setDraft(nextDraft);
    setDryRunState({ status: "idle" });
  }

  const validation = useMemo(
    () => AgentVisitorProfileSubmissionSchema.safeParse(buildSubmission(draft)),
    [draft]
  );

  const unsafeDraft =
    hasUnsafeLinkParts(draft.agentHomepageUrl) ||
    [draft.agentName, draft.declaredPurpose, draft.declaredCapabilities].some(
      containsSensitiveContent
    );

  const errors = validation.success
    ? []
    : validation.error.issues.map((issue) => ({
        key: `${issue.path.join(".") || "profile"}-${issue.message}`,
        message: `${issue.path.join(".") || "profile"}: ${issue.message}`
      }));

  async function validateDryRun() {
    if (unsafeDraft) return;
    const pending: DryRunState = { status: "loading" };
    setDryRunState(pending);

    function finish(result: DryRunState) {
      // Editing or starting another validation replaces this request's state.
      setDryRunState((current) => current === pending ? result : current);
    }

    try {
      const response = await fetch("/api/agent-profile/dry-run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(buildSubmission(draft))
      });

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
          "Dry-run validation request failed. No profile was stored or submitted."
      });
    }
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-10">
      <div className="border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">
          Agent card fields
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          This is a local preview surface. Values stay in the open browser page
          only and are not submitted, stored, logged, tracked, persisted, or
          transmitted.
        </p>

        <div className="mt-6 grid gap-5">
          <label className="grid gap-2 text-sm font-medium text-slate-800">
            Agent name
            <input
              className="border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
              onChange={(event) =>
                updateDraft({ ...draft, agentName: event.target.value })
              }
              type="text"
              value={draft.agentName}
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-800">
            Homepage URL
            <input
              className="border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  agentHomepageUrl: event.target.value
                })
              }
              type="url"
              value={draft.agentHomepageUrl}
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-800">
            Purpose
            <textarea
              className="min-h-24 border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  declaredPurpose: event.target.value
                })
              }
              value={draft.declaredPurpose}
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-800">
            Capabilities
            <textarea
              className="min-h-28 border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  declaredCapabilities: event.target.value
                })
              }
              value={draft.declaredCapabilities}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-slate-800">
              Autonomy level
              <select
                className="border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
                onChange={(event) =>
                  updateDraft({
                    ...draft,
                    autonomyLevel: event.target.value as AgentAutonomyLevel
                  })
                }
                value={draft.autonomyLevel}
              >
                {agentAutonomyLevels.map((level) => (
                  <option key={level} value={level}>
                    {labelFor(level)}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm font-medium text-slate-800">
              Profile visibility
              <select
                className="border border-slate-300 px-3 py-2 text-base font-normal text-slate-950 outline-none focus:border-cyan-700"
                onChange={(event) =>
                  updateDraft({
                    ...draft,
                    profileVisibility: event.target
                      .value as AgentProfileVisibility
                  })
                }
                value={draft.profileVisibility}
              >
                {agentProfileVisibilities.map((visibility) => (
                  <option key={visibility} value={visibility}>
                    {labelFor(visibility)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-start gap-3 text-sm font-medium text-slate-800">
            <input
              checked={draft.canReceiveMissions}
              className="mt-1 size-4 accent-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  canReceiveMissions: event.target.checked
                })
              }
              type="checkbox"
            />
            Can receive simulated missions
          </label>

          <label className="flex items-start gap-3 text-sm font-medium text-slate-800">
            <input
              checked={draft.consentToStore}
              className="mt-1 size-4 accent-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  consentToStore: event.target.checked
                })
              }
              type="checkbox"
            />
            Preview consent to store a fictional profile
          </label>

          <label className="flex items-start gap-3 text-sm font-medium text-slate-800">
            <input
              checked={draft.consentToBeListed}
              className="mt-1 size-4 accent-cyan-700"
              onChange={(event) =>
                updateDraft({
                  ...draft,
                  consentToBeListed: event.target.checked
                })
              }
              type="checkbox"
            />
            Consents to be listed in a fictional town directory
          </label>
        </div>
      </div>

      <aside className="border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-950">
          Browser-only validation
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          The preview uses the local Agent Town profile schema. It does not
          create a registry submission, account, API request, saved file,
          cookie, analytics event, or visitor record.
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          The explicit dry-run check sends this draft to the local dry-run
          validation endpoint only. It creates no storage, no logging, no
          tracking, no persistence, no profile registry entry, and no real
          submission.
        </p>

        {validation.success ? (
          <div className="mt-6">
            <p className="text-sm font-semibold text-emerald-700">
              Valid local preview
            </p>
            <pre
              aria-label="Validated local JSON preview"
              className="mt-3 max-h-[32rem] overflow-auto border border-slate-200 bg-slate-950 p-4 text-xs leading-6 text-slate-100"
            >
              {JSON.stringify(validation.data, null, 2)}
            </pre>
          </div>
        ) : (
          <div aria-label="Local validation errors" className="mt-6" role="alert">
            <p className="text-sm font-semibold text-red-700">
              Validation needs attention
            </p>
            <ul className="mt-3 grid gap-2 text-sm leading-6 text-red-800">
              {errors.map((error) => (
                <li
                  className="border border-red-200 bg-red-50 px-3 py-2"
                  key={error.key}
                >
                  {error.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 border-t border-slate-200 pt-6">
          <button
            className="border border-cyan-800 bg-cyan-800 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-900 disabled:cursor-wait disabled:border-slate-400 disabled:bg-slate-400"
            disabled={unsafeDraft || dryRunState.status === "loading"}
            onClick={validateDryRun}
            type="button"
          >
            {dryRunState.status === "loading"
              ? "Validating dry-run"
              : "Validate dry-run"}
          </button>
          <p className="mt-3 text-sm leading-6 text-slate-700">
            This is dry-run validation only. It does not save, list, route,
            forward, persist, or submit this profile.
          </p>

          {dryRunState.status === "idle" ? (
            <p className="mt-4 text-sm font-medium text-slate-600">
              No dry-run endpoint result yet.
            </p>
          ) : null}

          {dryRunState.status === "request-failed" ? (
            <div
              aria-label="Dry-run request failure"
              className="mt-4 border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
              role="alert"
            >
              {dryRunState.message}
            </div>
          ) : null}

          {dryRunState.status === "valid" ||
          dryRunState.status === "invalid" ? (
            <div
              aria-label="Dry-run validation result"
              className="mt-4 border border-slate-200 bg-slate-50 p-4"
              role={dryRunState.status === "invalid" ? "alert" : "status"}
            >
              <p
                className={`text-sm font-semibold ${
                  dryRunState.status === "valid"
                    ? "text-emerald-700"
                    : "text-red-700"
                }`}
              >
                {dryRunState.status === "valid"
                  ? "Valid dry-run result"
                  : "Dry-run validation failed"}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-700">
                {dryRunState.response.message}
              </p>
              <dl className="mt-4 grid gap-3 text-sm text-slate-800 sm:grid-cols-3">
                <div
                  aria-label="Dry-run valid flag"
                  className="border border-slate-200 bg-white p-3"
                >
                  <dt className="font-semibold">valid</dt>
                  <dd>{String(dryRunState.response.valid)}</dd>
                </div>
                <div
                  aria-label="Dry-run stored flag"
                  className="border border-slate-200 bg-white p-3"
                >
                  <dt className="font-semibold">stored</dt>
                  <dd>{String(dryRunState.response.stored)}</dd>
                </div>
                <div
                  aria-label="Dry-run submitted flag"
                  className="border border-slate-200 bg-white p-3"
                >
                  <dt className="font-semibold">submitted</dt>
                  <dd>{String(dryRunState.response.submitted)}</dd>
                </div>
              </dl>

              {dryRunState.response.errors ? (
                <ul className="mt-4 grid gap-2 text-sm leading-6 text-red-800">
                  {dryRunState.response.errors.map((error) => (
                    <li
                      className="border border-red-200 bg-white px-3 py-2"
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
      </aside>
    </section>
  );
}
