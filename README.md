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

The dashboard uses a separate MongoDB database named `cutom-invite`, with the independent collections `cutom-invite-guests` and `cutom-invite-rsvps`. It does not read or write the invitation app's existing data. Configure these environment variables:

- `CUTOM_INVITE_MONGODB_SETUP_URI`: temporary database-administrator URI for the one-time collection setup.
- `CUTOM_INVITE_MONGODB_URI`: runtime URI for a restricted database user.
- `CUTOM_INVITE_SESSION_SECRET`: a private random secret used to sign host sessions.

Run `npm run db:setup:cutom-invite` once using the setup URI. The script only creates missing collections and indexes; it does not drop or replace anything. Then create a runtime role restricted to these collection actions:

```javascript
use cutom-invite
db.createRole({
  role: "cutomInviteRuntime",
  privileges: [
    { resource: { db: "cutom-invite", collection: "cutom-invite-guests" }, actions: ["find", "insert", "update", "remove"] },
    { resource: { db: "cutom-invite", collection: "cutom-invite-rsvps" }, actions: ["find", "insert", "update", "remove"] }
  ],
  roles: []
})
```

Assign that role to the user configured in `CUTOM_INVITE_MONGODB_URI`. Do not grant the runtime user `dropCollection`, `dropDatabase`, or database-administrator privileges. Keep the setup URI out of the deployed app runtime.

Personalized links are created from the guest list and include a unique invitation token. RSVPs are accepted only through those links. The restricted runtime role prevents the application from dropping these collections; database administrators can still manage them.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
