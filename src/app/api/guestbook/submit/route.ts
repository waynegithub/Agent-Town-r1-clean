import { NextResponse } from "next/server";
import { publicGuestbookStore } from "../../../../domain/guestbook-store-instance";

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
        public: false,
        message: "Guestbook submission accepts JSON requests only."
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
        public: false,
        message: "Request body must be valid JSON."
      },
      { status: 400 }
    );
  }

  const result = publicGuestbookStore.submitEntry(payload);

  return NextResponse.json(result, { status: result.valid ? 201 : 400 });
}

export function GET() {
  return NextResponse.json(
    {
      valid: false,
      submitted: false,
      stored: false,
      public: false,
      message: "Guestbook submission requires POST."
    },
    { status: 405 }
  );
}
