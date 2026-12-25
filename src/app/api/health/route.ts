import { NextResponse } from "next/server";

const healthStatus = {
  ok: true,
  service: "agent-town",
  mode: "local-first-mvp",
  stores: "in-memory",
  externalCalls: false,
  tracking: false
} as const;

const responseHeaders = {
  "cache-control": "no-store"
} as const;

export function GET(_request?: Request) {
  void _request;

  return NextResponse.json(healthStatus, {
    headers: responseHeaders
  });
}

export function HEAD() {
  return new Response(null, {
    status: 200,
    headers: responseHeaders
  });
}

function methodNotAllowed() {
  return NextResponse.json(
    {
      ok: false,
      service: "agent-town",
      message: "Health check is read-only and requires GET or HEAD."
    },
    {
      status: 405,
      headers: {
        ...responseHeaders,
        allow: "GET, HEAD"
      }
    }
  );
}

export const POST = methodNotAllowed;
export const PUT = methodNotAllowed;
export const PATCH = methodNotAllowed;
export const DELETE = methodNotAllowed;
