# Golden Splendor — Digital Wedding Invitation (`cutom-invite-6`)

Standalone Next.js wedding invitation website built exclusively around the **Golden Splendor** design.

## Features

- **Cinematic Video Envelope Gate** with tap-to-open reveal and skip option
- **Background Music** (`/music/traditional.mp3`) with floating audio toggle
- **Gold Particle Canvas Animation** after envelope reveal
- **Hero & Gilded Date Card** with Google Calendar integration
- **Our Story Timeline** with illustrated keepsake artwork
- **Live Countdown Timer** to the wedding date
- **Schedule of Events** & **When & Where** with interactive Google/Apple Maps venue card
- **Moments in Gold Gallery** with lightbox preview
- **RSVP Form** with guest-specific links and server-side RSVP recording
- **Couple host dashboard** for editing the guest list and creating personalized invitation links
- **RSVP management** with pending, accepted, and declined guest responses

## Couple Dashboard Setup

The host login uses the couple names joined by a hyphen as the username and the wedding date as `YYYYMMDD` for the password. Open `/login` to sign in.

The dashboard uses a separate MongoDB database (defaults to `cutom-invite`), with the independent collections `cutom-invite-guests` and `cutom-invite-rsvps`. Set `CUTOM_INVITE_MONGODB_URI` to the connection URI for the new database and, if desired, `CUTOM_INVITE_MONGODB_DATABASE` to its name. It does not read or write the invitation app's existing data. Configure:

- `CUTOM_INVITE_MONGODB_URI`: the app's MongoDB URI; the setup script uses this by default.
- `CUTOM_INVITE_MONGODB_SETUP_URI`: optional one-time setup URI if you want to use a separate database administrator.
- `CUTOM_INVITE_MONGODB_DATABASE`: optional database name; defaults to `cutom-invite`.
- `CUTOM_INVITE_SESSION_SECRET`: a private random secret used to sign host sessions.

Run `npm run db:setup:cutom-invite` once. The script uses the optional setup URI when provided, otherwise the runtime URI. It only creates missing collections and indexes; it does not drop or replace anything. To use one URI and still prevent the app from dropping collections, give its MongoDB user a custom role limited to these actions:

The role example uses the default database name. If `CUTOM_INVITE_MONGODB_DATABASE` is different, replace the database name below with that value.

```javascript
use cutom-invite
db.createRole({
  role: "cutomInviteRuntime",
  privileges: [
    { resource: { db: "cutom-invite", collection: "" }, actions: ["listCollections", "createCollection"] },
    { resource: { db: "cutom-invite", collection: "cutom-invite-guests" }, actions: ["find", "insert", "update", "remove", "createIndex"] },
    { resource: { db: "cutom-invite", collection: "cutom-invite-rsvps" }, actions: ["find", "insert", "update", "remove", "createIndex"] }
  ],
  roles: []
})
```

Assign that role to the database user in the URI. Do not grant it `dropCollection`, `dropDatabase`, or database-administrator privileges. If you use an administrator URI as the runtime URI, the app account may be able to delete collections; use the optional setup URI only for bootstrapping instead.

Personalized links are created from the guest list and include a unique invitation token. RSVPs are accepted only through those links. The restricted role prevents the application from dropping these collections; database administrators can still manage them.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
