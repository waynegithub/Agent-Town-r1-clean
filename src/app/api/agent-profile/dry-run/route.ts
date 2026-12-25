import { NextResponse } from "next/server";
import type { ZodIssue } from "zod";
import { AgentVisitorProfileSubmissionSchema } from "../../../../domain/schemas";

const dryRunMessage = "Dry-run validation only. No profile was stored or submitted.";
const invalidMessage =
  "Dry-run validation failed. No profile was stored or submitted.";

type ValidationError = {
  path: string;
  message: string;
};

function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.includes("application/json") === true;
}

function sanitizeIssue(issue: ZodIssue): ValidationError {
  if (issue.code === "unrecognized_keys") {
    return {
      path: "profile",
      message: "Request contains unsupported profile fields."
    };
  }

  return {
    path: issue.path.join(".") || "profile",
    message: issue.message
  };
}

export async function POST(request: Request) {
  if (!isJsonRequest(request)) {
    return NextResponse.json(
      {
        valid: false,
        stored: false,
        submitted: false,
        message: "Dry-run validation accepts JSON requests only."
      },
      { status: 415 }
    );
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      {
        valid: false,
        stored: false,
        submitted: false,
        message: "Request body must be valid JSON."
      },
      { status: 400 }
    );
  }

  const parsed = AgentVisitorProfileSubmissionSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        valid: false,
        stored: false,
        submitted: false,
        message: invalidMessage,
        errors: parsed.error.issues.map(sanitizeIssue)
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    valid: true,
    stored: false,
    submitted: false,
    message: dryRunMessage,
    profile: parsed.data
  });
}

export function GET() {
  return NextResponse.json(
    {
      valid: false,
      stored: false,
      submitted: false,
      message: "Dry-run validation requires POST."
    },
    { status: 405 }
  );
}
