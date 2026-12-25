import { NextResponse } from "next/server";
import { missionTraceStore } from "../../../../../../domain/mission-trace-store-instance";
import { agentProfileStore } from "../../../../../../domain/profile-store-instance";

type MissionTraceRouteContext = {
  params: Promise<{
    scenarioId: string;
  }>;
};

function isJsonRequest(request: Request): boolean {
  return request.headers.get("content-type")?.includes("application/json") === true;
}

export async function POST(
  request: Request,
  { params }: MissionTraceRouteContext
) {
  const { scenarioId } = await params;

  if (!isJsonRequest(request)) {
    return NextResponse.json(
      {
        valid: false,
        created: false,
        stored: false,
        public: false,
        message: "Mission trace creation accepts JSON requests only."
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

  const result = missionTraceStore.createTrace(
    scenarioId,
    payload,
    agentProfileStore
  );

  if (!result.valid) {
    const status = result.message.includes("known public simulated mission")
      ? 404
      : 400;

    return NextResponse.json(result, { status });
  }

  return NextResponse.json(result, { status: 201 });
}

export function GET() {
  return NextResponse.json(
    {
      valid: false,
      created: false,
      stored: false,
      public: false,
      message: "Mission trace creation requires POST."
    },
    { status: 405 }
  );
}
