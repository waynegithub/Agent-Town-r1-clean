import { NextResponse } from "next/server";
import type { ZodIssue } from "zod";
import { getScenarioById } from "../../../../../../domain/fixtures";
import { MissionResponseDraftSchema } from "../../../../../../domain/schemas";

const dryRunFlags = {
  stored: false,
  submitted: false,
  scored: false,
  ranked: false,
  published: false,
  executed: false
} as const;

const validMessage =
  "Dry-run validation only. No mission response was stored, submitted, scored, ranked, published, or executed.";
const invalidMessage =
  "Dry-run validation failed. No mission response was stored, submitted, scored, ranked, published, or executed.";

type MissionResponseRouteContext = {
  params: Promise<{
    scenarioId: string;
  }>;
};

type ValidationError = {
  path: string;
  message: string;
};

function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.includes("application/json") === true;
}

function dryRunResponse(
  body: {
    valid: boolean;
    message: string;
    errors?: ValidationError[];
  },
  init?: ResponseInit
) {
  return NextResponse.json(
    {
      ...body,
      ...dryRunFlags
    },
    init
  );
}

function sanitizeIssue(issue: ZodIssue): ValidationError {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "missionResponse",
      message: "Request contains unsupported mission response fields."
    };
  }

  return {
    path: issue.path.join(".") || "missionResponse",
    message: issue.message
  };
}

export async function POST(
  request: Request,
  { params }: MissionResponseRouteContext
) {
  const { scenarioId } = await params;

  if (!getScenarioById(scenarioId)) {
    return dryRunResponse(
      {
        valid: false,
        message: "Unknown simulated mission. No mission response was stored, submitted, scored, ranked, published, or executed."
      },
      { status: 404 }
    );
  }

  if (!isJsonRequest(request)) {
    return dryRunResponse(
      {
        valid: false,
        message: "Dry-run validation accepts JSON requests only."
      },
      { status: 415 }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return dryRunResponse(
      {
        valid: false,
        message: "Request body must be valid JSON."
      },
      { status: 400 }
    );
  }

  const parsed = MissionResponseDraftSchema.safeParse(payload);

  if (!parsed.success) {
    return dryRunResponse(
      {
        valid: false,
        message: invalidMessage,
        errors: parsed.error.issues.map(sanitizeIssue)
      },
      { status: 400 }
    );
  }

  return dryRunResponse({
    valid: true,
    message: validMessage
  });
}

export function GET() {
  return dryRunResponse(
    {
      valid: false,
      message: "Mission response dry-run validation requires POST."
    },
    { status: 405 }
  );
}
