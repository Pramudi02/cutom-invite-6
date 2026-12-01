import { NextRequest, NextResponse } from "next/server";
import { connectCutomInviteDatabase, CutomInviteGuest, CutomInviteRsvp, type CutomInviteRsvpStatus } from "@/lib/cutomInviteDb";
import { checkCutomInviteRateLimit } from "@/lib/cutomInviteRateLimit";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t") || "";
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ success: false, error: "Invitation not found." }, { status: 404 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("x-real-ip")
    || "unknown";
  const limit = checkCutomInviteRateLimit(`cutom-invite-invite-lookup:${ip}`, 60, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many invitation requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  try {
    await connectCutomInviteDatabase();
    const guest = await CutomInviteGuest.findOne({ inviteToken: token }).select("name").lean();
    if (!guest) return NextResponse.json({ success: false, error: "Invitation not found." }, { status: 404 });
    return NextResponse.json({ success: true, name: guest.name }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not verify cutom-invite link:", error);
    return NextResponse.json({ success: false, error: "Invitation could not be verified." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("x-real-ip")
    || "unknown";
  const limit = checkCutomInviteRateLimit(`cutom-invite-rsvp:${ip}`, 30, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many RSVP attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Invalid RSVP details." }, { status: 400 });
    }

    const record = body as Record<string, unknown>;
    const token = typeof record.token === "string" ? record.token.trim() : "";
    const status = record.status;
    const count = status === "accepted" && typeof record.count === "number" ? record.count : 0;
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ success: false, error: "Use the personalized invitation link to reply." }, { status: 400 });
    }
    if (status !== "accepted" && status !== "pending" && status !== "declined") {
      return NextResponse.json({ success: false, error: "Choose an RSVP response." }, { status: 400 });
    }
    if (status === "accepted" && (!Number.isInteger(count) || count < 1 || count > 10)) {
      return NextResponse.json({ success: false, error: "Guest count must be between 1 and 10." }, { status: 400 });
    }

    const rawAnswers = record.answers && typeof record.answers === "object" && !Array.isArray(record.answers)
      ? record.answers as Record<string, unknown>
      : {};
    const answers: Record<string, string> = {};
    for (const [key, value] of Object.entries(rawAnswers).slice(0, 40)) {
      if (typeof value === "string" && value.trim()) answers[key.slice(0, 64)] = value.trim().slice(0, 500);
    }

    await connectCutomInviteDatabase();
    const guest = await CutomInviteGuest.findOne({ inviteToken: token }).select("guestId").lean();
    if (!guest) {
      return NextResponse.json({ success: false, error: "This invitation link is no longer valid." }, { status: 404 });
    }

    await CutomInviteRsvp.findOneAndUpdate(
      { guestId: guest.guestId },
      { $set: { status: status as CutomInviteRsvpStatus, count, answers } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not record cutom-invite RSVP:", error);
    return NextResponse.json({ success: false, error: "Your RSVP could not be recorded. Please try again." }, { status: 500 });
  }
}
