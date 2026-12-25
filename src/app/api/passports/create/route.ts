import { NextResponse } from "next/server";
import { agentProfileStore } from "../../../../domain/profile-store-instance";
import { agentPassportStore } from "../../../../domain/passport-store-instance";

function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.includes("application/json") === true;
}

export async function POST(request: Request) {
  if (!isJsonRequest(request)) {
    return NextResponse.json(
      {
        valid: false,
        created: false,
        stored: false,
        public: false,
        message: "Passport creation accepts JSON requests only."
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
        created: false,
        stored: false,
        public: false,
        message: "Request body must be valid JSON."
      },
      { status: 400 }
    );
  }

  const result = agentPassportStore.createPassport(payload, agentProfileStore);

  return NextResponse.json(result, { status: result.valid ? 201 : 400 });
}

export function GET() {
  return NextResponse.json(
    {
      valid: false,
      created: false,
      stored: false,
      public: false,
      message: "Passport creation requires POST."
    },
    { status: 405 }
  );
}
