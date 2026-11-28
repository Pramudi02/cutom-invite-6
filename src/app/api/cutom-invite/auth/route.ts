import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { GOLDEN_SPLENDOR_CONFIG } from "@/data/goldenSplendorConfig";
import { checkCutomInviteRateLimit, clearCutomInviteRateLimit } from "@/lib/cutomInviteRateLimit";
import {
  createHostSessionToken,
  CUTOM_INVITE_COOKIE,
  getHostSession,
  hostCookieOptions,
} from "@/lib/cutomInviteSession";

function expectedUsername() {
  return GOLDEN_SPLENDOR_CONFIG.coupleNames
    .map((name) => name.trim().toLowerCase().replace(/[^a-z0-9]/g, ""))
    .join("-");
}

function expectedWeddingDatePassword() {
  return GOLDEN_SPLENDOR_CONFIG.weddingDate.slice(0, 10).replace(/\D/g, "");
}

function secretMatches(received: string, expected: string) {
  const receivedBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length
    && timingSafeEqual(receivedBytes, expectedBytes);
}

export async function GET(req: NextRequest) {
  if (!getHostSession(req)) {
    return NextResponse.json({ success: false }, { status: 401 });
  }
  return NextResponse.json({ success: true, user: { name: GOLDEN_SPLENDOR_CONFIG.coupleNames.join(" & ") } });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("x-real-ip")
    || "unknown";
  const ipLimit = checkCutomInviteRateLimit(`cutom-invite-login-ip:${ip}`, 20, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many sign-in attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } },
    );
  }

  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Username and password are required." }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    const username = typeof record.username === "string" ? record.username.trim().toLowerCase() : "";
    const password = typeof record.password === "string" ? record.password.replace(/\D/g, "") : "";

    if (!username || !password) {
      return NextResponse.json({ success: false, error: "Username and password are required." }, { status: 400 });
    }

    const accountLimit = checkCutomInviteRateLimit(`cutom-invite-login-account:${username}`, 10, 15 * 60 * 1000);
    if (!accountLimit.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many attempts for this username. Please try again later." },
        { status: 429, headers: { "Retry-After": String(accountLimit.retryAfterSeconds) } },
      );
    }

    if (!secretMatches(username, expectedUsername()) || !secretMatches(password, expectedWeddingDatePassword())) {
      return NextResponse.json({ success: false, error: "Incorrect username or wedding date." }, { status: 401 });
    }

    clearCutomInviteRateLimit(`cutom-invite-login-ip:${ip}`);
    clearCutomInviteRateLimit(`cutom-invite-login-account:${username}`);
    const response = NextResponse.json({ success: true });
    response.cookies.set(CUTOM_INVITE_COOKIE, createHostSessionToken(), hostCookieOptions);
    return response;
  } catch (error) {
    console.error("Could not complete couple sign-in:", error);
    return NextResponse.json({ success: false, error: "Sign-in could not be completed." }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(CUTOM_INVITE_COOKIE, "", { ...hostCookieOptions, maxAge: 0 });
  return response;
}
