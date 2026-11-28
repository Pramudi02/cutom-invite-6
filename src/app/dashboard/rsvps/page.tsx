"use client";

import { useEffect, useState } from "react";

type GuestResponse = {
  guestId: string;
  name: string;
  status: "pending" | "accepted" | "declined";
  count: number;
  answers: Record<string, string>;
  respondedAt: string | null;
};

export default function RsvpManagementPage() {
  const [guests, setGuests] = useState<GuestResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/cutom-invite/guests", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Could not load RSVP results.");
        if (active) setGuests(result.guests);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load RSVP results.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const accepted = guests.filter((guest) => guest.status === "accepted");
  const pending = guests.filter((guest) => guest.status === "pending");
  const declined = guests.filter((guest) => guest.status === "declined");
  const totalAccepted = accepted.reduce((total, guest) => total + guest.count, 0);

  const group = (title: string, entries: GuestResponse[], empty: string) => (
    <section className="overflow-hidden rounded-3xl border border-[#e4d4b5] bg-white/70">
      <div className="flex items-center justify-between border-b border-[#eee2cc] px-5 py-4">
        <h2 className="font-serif text-2xl">{title}</h2>
        <span className="rounded-full bg-[#f5ecd8] px-3 py-1 text-xs font-semibold text-[#765f3e]">{entries.length}</span>
      </div>
      {entries.length === 0 ? (
        <p className="px-5 py-6 text-sm text-[#8c7655]">{empty}</p>
      ) : (
        <ul className="divide-y divide-[#eee2cc]">
          {entries.map((guest) => (
            <li key={guest.guestId} className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{guest.name}</p>
                {guest.status === "accepted" && (
                  <span className="rounded-full bg-[#edf4e7] px-3 py-1 text-xs font-semibold text-[#55783c]">
                    {guest.count} {guest.count === 1 ? "attending" : "attending"}
                  </span>
                )}
                {guest.respondedAt && <time className="text-xs text-[#8c7655]">{new Date(guest.respondedAt).toLocaleString()}</time>}
              </div>
              {Object.keys(guest.answers).length > 0 && (
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {Object.entries(guest.answers).map(([question, answer]) => (
                    <div key={question} className="rounded-xl bg-[#faf5e9] px-3 py-2">
                      <dt className="text-xs text-[#8c7655]">{question}</dt>
                      <dd className="mt-1">{answer}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <section>
      <p className="text-[10px] uppercase tracking-[0.35em] text-[#8c6d2a]">Guest responses</p>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl">RSVP management</h1>
      <p className="mt-3 text-sm leading-6 text-[#765f3e]">Review replies from your personalized invitations.</p>

      {error && <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {loading ? (
        <p className="mt-8 rounded-3xl border border-[#e4d4b5] bg-white/70 p-8 text-center text-sm text-[#765f3e]">Loading responses...</p>
      ) : (
        <>
          <div className="mt-7 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#e4d4b5] bg-white/70 p-4"><p className="text-xs text-[#8c7655]">Invitations</p><p className="mt-1 text-2xl font-semibold">{guests.length}</p></div>
            <div className="rounded-2xl border border-[#e4d4b5] bg-white/70 p-4"><p className="text-xs text-[#8c7655]">Pending</p><p className="mt-1 text-2xl font-semibold">{pending.length}</p></div>
            <div className="rounded-2xl border border-[#e4d4b5] bg-white/70 p-4"><p className="text-xs text-[#8c7655]">Accepted</p><p className="mt-1 text-2xl font-semibold">{accepted.length}</p></div>
            <div className="rounded-2xl border border-[#e4d4b5] bg-white/70 p-4"><p className="text-xs text-[#8c7655]">Guests attending</p><p className="mt-1 text-2xl font-semibold">{totalAccepted}</p></div>
          </div>
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            {group("Pending", pending, "Everyone has replied.")}
            {group("Accepted", accepted, "No guests have accepted yet.")}
            {group("Declined", declined, "No declines have been received.")}
          </div>
        </>
      )}
    </section>
  );
}
