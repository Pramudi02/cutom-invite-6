import mongoose from "mongoose";

const uri = process.env.CUTOM_INVITE_MONGODB_SETUP_URI || process.env.CUTOM_INVITE_MONGODB_URI;
if (!uri) {
  throw new Error("Set CUTOM_INVITE_MONGODB_URI or CUTOM_INVITE_MONGODB_SETUP_URI for one-time setup.");
}

const database = process.env.CUTOM_INVITE_MONGODB_DATABASE || "cutom-invite";
const collections = ["cutom-invite-guests", "cutom-invite-rsvps"];

try {
  await mongoose.connect(uri, { dbName: database, serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB did not provide a database connection.");

  for (const name of collections) {
    const exists = await db.listCollections({ name }, { nameOnly: true }).hasNext();
    if (!exists) {
      await db.createCollection(name);
      console.log(`Created ${database}.${name}`);
    } else {
      console.log(`Keeping existing ${database}.${name}`);
    }
  }

  await db.collection("cutom-invite-guests").createIndex({ guestId: 1 }, { unique: true });
  await db.collection("cutom-invite-guests").createIndex({ inviteToken: 1 }, { unique: true });
  await db.collection("cutom-invite-rsvps").createIndex({ guestId: 1 }, { unique: true });
  console.log("Created or verified the cutom-invite indexes.");
} finally {
  await mongoose.disconnect();
}
