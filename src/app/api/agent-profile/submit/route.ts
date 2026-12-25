import { NextResponse } from "next/server";
import { agentProfileStore } from "../../../../domain/profile-store-instance";

function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.includes("application/json") === true;
}

export async function POST(request: Request) {
  if (!isJsonRequest(request)) {
    return NextResponse.json(
      {
        valid: false,
        submitted: false,
        stored: false,
        message: "Profile submission accepts JSON requests only."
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
        submitted: false,
        stored: false,
        message: "Request body must be valid JSON."
      },
      { status: 400 }
    );
  }

  const result = agentProfileStore.storeProfile(payload);

  return NextResponse.json(result, { status: result.valid ? 201 : 400 });
}

export function GET() {
  return NextResponse.json(
    {
      valid: false,
      submitted: false,
      stored: false,
      message: "Profile submission requires POST."
    },
    { status: 405 }
  );
}
