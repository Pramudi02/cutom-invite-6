import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectCutomInviteDatabase, CutomInviteGuest, CutomInviteRsvp } from "@/lib/cutomInviteDb";
import { getHostSession } from "@/lib/cutomInviteSession";

function unauthorized() {
  return NextResponse.json({ success: false, error: "Sign in to manage the guest list." }, { status: 401 });
}

function failure(error: unknown) {
  console.error("Could not access the cutom-invite guest tables:", error);
  if (
    error instanceof Error
    && error.message === "CUTOM_INVITE_MONGODB_URI must be configured for the separate cutom-invite database"
  ) {
    return NextResponse.json(
      { success: false, error: "Database setup is incomplete. Set CUTOM_INVITE_MONGODB_URI in .env and restart the app." },
      { status: 503 },
    );
  }
  return NextResponse.json({ success: false, error: "Guest data is temporarily unavailable." }, { status: 500 });
}

function guestName(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, 150) : "";
}

export async function GET(req: NextRequest) {
  if (!getHostSession(req)) return unauthorized();

  try {
    await connectCutomInviteDatabase();
    const [guestRecords, rsvpRecords] = await Promise.all([
      CutomInviteGuest.find().sort({ createdAt: -1 }).lean(),
      CutomInviteRsvp.find().lean(),
    ]);
    const rsvpsByGuest = new Map(rsvpRecords.map((record) => [record.guestId, record]));
    const guests = guestRecords.map((guest) => {
      const rsvp = rsvpsByGuest.get(guest.guestId);
      return {
        guestId: guest.guestId,
        name: guest.name,
        inviteToken: guest.inviteToken,
        invitationSentAt: guest.invitationSentAt || null,
        status: rsvp?.status || "awaiting",
        count: rsvp?.count || 0,
        answers: rsvp?.answers || {},
        respondedAt: rsvp?.updatedAt || null,
      };
    });
    return NextResponse.json({ success: true, guests }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(req: NextRequest) {
  if (!getHostSession(req)) return unauthorized();

  try {
    const body: unknown = await req.json();
    const name = body && typeof body === "object" && !Array.isArray(body)
      ? guestName((body as Record<string, unknown>).name)
      : "";
    if (!name) return NextResponse.json({ success: false, error: "A guest name is required." }, { status: 400 });

    await connectCutomInviteDatabase();
    const guest = await CutomInviteGuest.create({
      guestId: randomUUID(),
      name,
      inviteToken: randomBytes(32).toString("hex"),
    });
    return NextResponse.json({
      success: true,
      guest: {
        guestId: guest.guestId,
        name: guest.name,
        inviteToken: guest.inviteToken,
        invitationSentAt: guest.invitationSentAt || null,
        status: "awaiting",
        count: 0,
        answers: {},
        respondedAt: null,
      },
    }, { status: 201 });
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(req: NextRequest) {
  if (!getHostSession(req)) return unauthorized();

  try {
    const body: unknown = await req.json();
    const record = body && typeof body === "object" && !Array.isArray(body)
      ? body as Record<string, unknown>
      : {};
    const id = typeof record.guestId === "string" ? record.guestId : "";
    if (!id) return NextResponse.json({ success: false, error: "A guest is required." }, { status: 400 });

    if (record.action === "mark-sent") {
      await connectCutomInviteDatabase();
      const guest = await CutomInviteGuest.findOneAndUpdate(
        { guestId: id },
        { $set: { invitationSentAt: new Date() } },
        { new: true },
      ).select("invitationSentAt").lean();
      if (!guest) return NextResponse.json({ success: false, error: "Guest not found." }, { status: 404 });
      if (!(guest.invitationSentAt instanceof Date) || Number.isNaN(guest.invitationSentAt.getTime())) {
        return NextResponse.json(
          { success: false, error: "Could not save the invitation sent status. Restart the app and try again." },
          { status: 500 },
        );
      }
      return NextResponse.json({ success: true, invitationSentAt: guest.invitationSentAt });
    }

    const name = guestName(record.name);
    if (!name) {
      return NextResponse.json({ success: false, error: "A guest and a valid name are required." }, { status: 400 });
    }

    await connectCutomInviteDatabase();
    const guest = await CutomInviteGuest.findOneAndUpdate(
      { guestId: id },
      { $set: { name } },
      { new: true, runValidators: true },
    ).lean();
    if (!guest) return NextResponse.json({ success: false, error: "Guest not found." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(req: NextRequest) {
  if (!getHostSession(req)) return unauthorized();

  try {
    const body: unknown = await req.json();
    const guestId = body && typeof body === "object" && !Array.isArray(body)
      && typeof (body as Record<string, unknown>).guestId === "string"
      ? (body as Record<string, unknown>).guestId as string
      : "";
    if (!guestId) return NextResponse.json({ success: false, error: "A guest ID is required." }, { status: 400 });

    await connectCutomInviteDatabase();
    const result = await CutomInviteGuest.deleteOne({ guestId });
    if (!result.deletedCount) return NextResponse.json({ success: false, error: "Guest not found." }, { status: 404 });
    await CutomInviteRsvp.deleteOne({ guestId });
    return NextResponse.json({ success: true });
  } catch (error) {
    return failure(error);
  }
}
