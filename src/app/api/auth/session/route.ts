import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

const COOKIE_BASE = {
  path: "/",
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  httpOnly: true,
};

export async function GET(req: NextRequest) {
  const token = req.cookies.get("sb-access-token")?.value;
  if (!token) return NextResponse.json(null, { status: 401 });

  try {
    const res = await fetch(`${getServerEnv().BACKEND_URL}/api/auth/session`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return NextResponse.json(null, { status: res.status });
    const data: unknown = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(null, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const { accessToken, refreshToken } = (await req.json()) as {
    accessToken: string;
    refreshToken?: string;
  };
  const res = NextResponse.json({ ok: true });
  res.cookies.set("sb-access-token", accessToken, { ...COOKIE_BASE, maxAge: 60 * 60 });
  if (refreshToken) {
    res.cookies.set("sb-refresh-token", refreshToken, { ...COOKIE_BASE, maxAge: 30 * 24 * 60 * 60 });
  }
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("sb-access-token");
  res.cookies.delete("sb-refresh-token");
  return res;
}
