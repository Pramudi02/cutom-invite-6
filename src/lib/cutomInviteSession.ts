import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const CUTOM_INVITE_COOKIE = "cutom_invite_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

type HostSession = {
  sub: "wedding-host";
  exp: number;
};

declare global {
  var __cutomInviteSessionSecret: Buffer | undefined;
}

function getSessionSecret() {
  const configured = process.env.CUTOM_INVITE_SESSION_SECRET;
  if (configured) return Buffer.from(configured);
  if (process.env.NODE_ENV === "production") {
    throw new Error("CUTOM_INVITE_SESSION_SECRET must be configured in production");
  }
  globalThis.__cutomInviteSessionSecret ||= randomBytes(32);
  return globalThis.__cutomInviteSessionSecret;
}

function sign(body: string) {
  return createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
}

export function createHostSessionToken() {
  const payload: HostSession = {
    sub: "wedding-host",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function getHostSession(req: NextRequest) {
  const token = req.cookies.get(CUTOM_INVITE_COOKIE)?.value;
  if (!token) return false;

  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra) return false;

  try {
    const expected = Buffer.from(sign(body));
    const received = Buffer.from(signature);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<HostSession>;
    return payload.sub === "wedding-host"
      && typeof payload.exp === "number"
      && payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export const hostCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
