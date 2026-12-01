"use client";

import { useEffect, useState } from "react";

type GuestResponse = {
  guestId: string;
  name: string;
  status: "awaiting" | "pending" | "accepted" | "declined";
  count: number;
  invitationSentAt: string | null;
  answers: Record<string, string>;
  respondedAt: string | null;
};

const responseStatusStyles: Record<GuestResponse["status"], string> = {
  awaiting: "bg-slate-50 text-slate-700 ring-slate-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  accepted: "bg-green-50 text-green-800 ring-green-200",
  declined: "bg-red-50 text-red-800 ring-red-200",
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
  const awaiting = guests.filter((guest) => guest.status === "awaiting");
  const pending = guests.filter((guest) => guest.status === "pending");
  const declined = guests.filter((guest) => guest.status === "declined");
  const sent = guests.filter((guest) => guest.invitationSentAt).length;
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
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${responseStatusStyles[guest.status]}`}>
                    {guest.status === "awaiting" ? "Awaiting response" : guest.status}
                    {guest.status === "accepted" && ` · ${guest.count} ${guest.count === 1 ? "person" : "people"} attending`}
                  </span>
                  {guest.invitationSentAt ? (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-200">Sent</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">Not sent</span>
                  )}
                </div>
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
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4"><p className="text-xs text-blue-700">Sent</p><p className="mt-1 text-2xl font-semibold text-blue-900">{sent}</p></div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs text-slate-600">Awaiting response</p><p className="mt-1 text-2xl font-semibold text-slate-900">{awaiting.length}</p></div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="text-xs text-amber-700">Pending</p><p className="mt-1 text-2xl font-semibold text-amber-900">{pending.length}</p></div>
            <div className="rounded-2xl border border-green-200 bg-green-50 p-4"><p className="text-xs text-green-700">Accepted</p><p className="mt-1 text-2xl font-semibold text-green-900">{accepted.length}</p></div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4"><p className="text-xs text-red-700">Declined</p><p className="mt-1 text-2xl font-semibold text-red-900">{declined.length}</p></div>
            <div className="rounded-2xl border border-[#e4d4b5] bg-white/70 p-4"><p className="text-xs text-[#8c7655]">People attending</p><p className="mt-1 text-2xl font-semibold">{totalAccepted}</p></div>
          </div>
          <div className="mt-7 grid gap-5 lg:grid-cols-2">
            {group("Awaiting response", awaiting, "Everyone has responded.")}
            {group("Pending", pending, "No guests have marked their response pending.")}
            {group("Accepted", accepted, "No guests have accepted yet.")}
            {group("Declined", declined, "No declines have been received.")}
          </div>
        </>
      )}
    </section>
  );
}
