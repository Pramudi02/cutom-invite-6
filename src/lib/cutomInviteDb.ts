import mongoose, { Schema } from "mongoose";

export const CUTOM_INVITE_DATABASE = process.env.CUTOM_INVITE_MONGODB_DATABASE || "cutom-invite";
export const CUTOM_INVITE_GUESTS_COLLECTION = "cutom-invite-guests";
export const CUTOM_INVITE_RSVPS_COLLECTION = "cutom-invite-rsvps";

export type CutomInviteRsvpStatus = "accepted" | "pending" | "declined";

export interface CutomInviteGuestRecord {
  guestId: string;
  name: string;
  inviteToken: string;
  invitationSentAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CutomInviteRsvpRecord {
  guestId: string;
  status: CutomInviteRsvpStatus;
  count: number;
  answers: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const guestSchema = new Schema<CutomInviteGuestRecord>({
  guestId: { type: String, required: true },
  name: { type: String, required: true, maxlength: 150 },
  inviteToken: { type: String, required: true },
  invitationSentAt: { type: Date, default: null },
}, {
  collection: CUTOM_INVITE_GUESTS_COLLECTION,
  timestamps: true,
  autoCreate: false,
  autoIndex: false,
});

const rsvpSchema = new Schema<CutomInviteRsvpRecord>({
  guestId: { type: String, required: true },
  status: { type: String, enum: ["accepted", "pending", "declined"], required: true },
  count: { type: Number, min: 0, max: 10, required: true },
  answers: { type: Schema.Types.Mixed, default: {} },
}, {
  collection: CUTOM_INVITE_RSVPS_COLLECTION,
  timestamps: true,
  autoCreate: false,
  autoIndex: false,
});

export const CutomInviteGuest = mongoose.models.CutomInviteGuest
  || mongoose.model<CutomInviteGuestRecord>("CutomInviteGuest", guestSchema, CUTOM_INVITE_GUESTS_COLLECTION);

export const CutomInviteRsvp = mongoose.models.CutomInviteRsvp
  || mongoose.model<CutomInviteRsvpRecord>("CutomInviteRsvp", rsvpSchema, CUTOM_INVITE_RSVPS_COLLECTION);

declare global {
  var __cutomInviteMongoPromise: Promise<typeof mongoose> | undefined;
}

export async function connectCutomInviteDatabase() {
  const uri = process.env.CUTOM_INVITE_MONGODB_URI;
  if (!uri) {
    throw new Error("CUTOM_INVITE_MONGODB_URI must be configured for the separate cutom-invite database");
  }

  if (mongoose.connection.readyState === 1) return mongoose;
  if (mongoose.connection.readyState === 0) globalThis.__cutomInviteMongoPromise = undefined;
  globalThis.__cutomInviteMongoPromise ||= mongoose.connect(uri, {
    dbName: CUTOM_INVITE_DATABASE,
    autoCreate: false,
    autoIndex: false,
    bufferCommands: false,
    serverSelectionTimeoutMS: 15000,
  });

  try {
    return await globalThis.__cutomInviteMongoPromise;
  } catch (error) {
    globalThis.__cutomInviteMongoPromise = undefined;
    throw error;
  }
}
