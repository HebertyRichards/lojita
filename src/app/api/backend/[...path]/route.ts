import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { getServerEnv } from "@/lib/env";
import type { ErrorCode } from "@/schemas/api-error";

/** The relay of ADR 0001. It decides nothing about the login: it only says which requests go on. */
const ROUTES = [
  "GET /api/auth/session",
  "POST /api/auth/register",
  "POST /api/auth/verify-email",
  "POST /api/auth/resend-verification",
  "POST /api/auth/login",
  "POST /api/auth/refresh",
  "POST /api/auth/logout",
  "POST /api/auth/recover-password",
  "POST /api/auth/reset-password",
  "PUT /api/auth/change-password",
];
// Railway writes X-Real-IP. Any other header about who is asking may be made up by the browser.
const REQUEST_HEADERS = ["accept", "content-type", "cookie", "x-csrf-token", "x-real-ip"];
const TIMEOUT = 10_000;
const MAX_BODY_BYTES = 10_000;

type Context = { params: Promise<{ path: string[] }> };

function refuse(status: number, code: ErrorCode, requestId: string = randomUUID()): Response {
  return Response.json(
    { code, fields: {}, params: {}, requestId },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}

function comesFromThisSite(request: NextRequest): boolean {
  const relation = request.headers.get("sec-fetch-site");
  if (relation) return relation === "same-origin";
  // Older browsers, and addresses without https on the local network.
  const origin = request.headers.get("origin");
  return (
    origin !== null &&
    URL.canParse(origin) &&
    new URL(origin).host === request.headers.get("host")
  );
}

async function readBody(request: NextRequest): Promise<Buffer | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
    size += part.value.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(part.value);
  }
  return Buffer.concat(chunks);
}

async function relay(request: NextRequest, { params }: Context): Promise<Response> {
  const path = `/${(await params).path.join("/")}`;
  const route = ROUTES.find((allowed) => allowed === `${request.method} ${path}`);
  if (!route) return refuse(404, "NOT_FOUND");

  const isRead = request.method === "GET";
  if (!isRead && !comesFromThisSite(request)) return refuse(403, "FORBIDDEN");
  const body = isRead ? undefined : await readBody(request);
  if (body === null) return refuse(413, "BAD_REQUEST");

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const answer = await fetch(`${getServerEnv().BACKEND_URL}${path}`, {
      method: request.method,
      headers,
      body: body?.length ? new Uint8Array(body) : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT),
    });

    const response = new Response(answer.body, {
      status: answer.status,
      headers: { "Cache-Control": "private, no-store" },
    });
    const type = answer.headers.get("content-type");
    if (type) response.headers.set("Content-Type", type);
    for (const cookie of answer.headers.getSetCookie()) {
      response.headers.append("Set-Cookie", cookie);
    }
    return response;
  } catch (error) {
    const requestId = randomUUID();
    console.error(`relay failed request_id=${requestId} ${route}`, error);
    return refuse(503, "NO_ANSWER", requestId);
  }
}

export { relay as GET, relay as POST, relay as PUT, relay as PATCH, relay as DELETE };
