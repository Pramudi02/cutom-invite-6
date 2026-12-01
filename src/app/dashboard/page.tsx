"use client";

import { Check, Copy, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type Guest = {
  guestId: string;
  name: string;
  inviteToken: string;
  status: "awaiting" | "pending" | "accepted" | "declined";
  count: number;
  invitationSentAt: string | null;
};

const responseStatusStyles: Record<Guest["status"], string> = {
  awaiting: "bg-slate-50 text-slate-700 ring-slate-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  accepted: "bg-green-50 text-green-800 ring-green-200",
  declined: "bg-red-50 text-red-800 ring-red-200",
};

function invitationUrl(guest: Guest) {
  return `${window.location.origin}/?g=${encodeURIComponent(guest.name)}&t=${guest.inviteToken}`;
}

export default function GuestListPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [newName, setNewName] = useState("");
  const [editingGuestId, setEditingGuestId] = useState("");
  const [editingName, setEditingName] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copyingGuestId, setCopyingGuestId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const refreshInProgress = useRef(false);

  const loadGuests = useCallback(async () => {
    if (refreshInProgress.current) return;
    refreshInProgress.current = true;
    setRefreshing(true);
    try {
      const response = await fetch("/api/cutom-invite/guests", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Could not load your guest list.");
      setGuests(result.guests);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load your guest list.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      refreshInProgress.current = false;
    }
  }, []);

  useEffect(() => {
    void loadGuests();
    const intervalId = window.setInterval(() => void loadGuests(), 3000);
    return () => window.clearInterval(intervalId);
  }, [loadGuests]);

  const addGuest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/cutom-invite/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Could not add this guest.");
      setGuests((current) => [result.guest, ...current]);
      setNewName("");
      setNotice("Guest added. Copy their personalized invitation link to share it.");
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : "Could not add this guest.");
    } finally {
      setSaving(false);
    }
  };

  const saveGuestName = async (guestId: string) => {
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/cutom-invite/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId, name: editingName }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Could not update this guest.");
      setGuests((current) => current.map((guest) => guest.guestId === guestId ? { ...guest, name: editingName.trim() } : guest));
      setEditingGuestId("");
      setNotice("Guest name updated. Previously shared links remain valid.");
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not update this guest.");
    } finally {
      setSaving(false);
    }
  };

  const removeGuest = async (guest: Guest) => {
    if (!window.confirm(`Remove ${guest.name} and their RSVP record?`)) return;
    setError("");
    try {
      const response = await fetch("/api/cutom-invite/guests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId: guest.guestId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || "Could not remove this guest.");
      setGuests((current) => current.filter((entry) => entry.guestId !== guest.guestId));
      setNotice("Guest removed.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not remove this guest.");
    }
  };

  const copyInvitation = async (guest: Guest) => {
    setError("");
    setNotice("");
    try {
      await navigator.clipboard.writeText(invitationUrl(guest));
    } catch {
      setError("Could not copy the invitation link. Check your browser clipboard permissions.");
      return;
    }

    setCopyingGuestId(guest.guestId);
    try {
      const response = await fetch("/api/cutom-invite/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId: guest.guestId, action: "mark-sent" }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Could not update the invitation status.");
      }
      if (typeof result.invitationSentAt !== "string") {
        throw new Error("The invitation copied, but its sent status was not returned.");
      }
      setGuests((current) => current.map((entry) => entry.guestId === guest.guestId
        ? { ...entry, invitationSentAt: result.invitationSentAt }
        : entry));
      setNotice(`Invitation link copied for ${guest.name}. Marked as sent.`);
    } catch (copyError) {
      const reason = copyError instanceof Error ? ` ${copyError.message}` : "";
      setError(`The link was copied, but its sent status could not be saved.${reason}`);
    } finally {
      setCopyingGuestId("");
    }
  };

  const acceptedCount = guests.filter((guest) => guest.status === "accepted").length;
  const awaitingCount = guests.filter((guest) => guest.status === "awaiting").length;
  const pendingCount = guests.filter((guest) => guest.status === "pending").length;
  const declinedCount = guests.filter((guest) => guest.status === "declined").length;
  const sentCount = guests.filter((guest) => guest.invitationSentAt).length;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#8c6d2a]">Your guest list</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Guests & invitations</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#765f3e]">
            Add or update guest names, then create a personalized link for each invitation.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void loadGuests()}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-full border border-[#d6bd8b] bg-white/70 px-4 py-2 text-sm font-semibold text-[#6e501b] hover:bg-[#f7f0e2] disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
            <span className="text-xs text-[#8c7655]">Auto-refreshes every 3 seconds</span>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:w-auto lg:grid-cols-6">
          <div className="rounded-2xl border border-[#7d591c] bg-gradient-to-br from-[#7d591c] to-[#a47b31] px-4 py-3 text-white shadow-md">
            <p className="text-xs text-white/80">Total guests</p>
            <p className="mt-1 text-2xl font-semibold">{guests.length}</p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3"><p className="text-xs text-blue-700">Sent</p><p className="mt-1 text-2xl font-semibold text-blue-900">{sentCount}</p></div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"><p className="text-xs text-slate-600">Awaiting response</p><p className="mt-1 text-2xl font-semibold text-slate-900">{awaitingCount}</p></div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"><p className="text-xs text-amber-700">Pending</p><p className="mt-1 text-2xl font-semibold text-amber-900">{pendingCount}</p></div>
          <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3"><p className="text-xs text-green-700">Accepted</p><p className="mt-1 text-2xl font-semibold text-green-900">{acceptedCount}</p></div>
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3"><p className="text-xs text-red-700">Declined</p><p className="mt-1 text-2xl font-semibold text-red-900">{declinedCount}</p></div>
        </div>
      </div>

      <form onSubmit={addGuest} className="mt-8 flex flex-col gap-3 rounded-3xl border border-[#e4d4b5] bg-white/70 p-4 sm:flex-row sm:p-5">
        <input
          required
          maxLength={150}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="Guest name"
          aria-label="Guest name"
          className="min-w-0 flex-1 rounded-xl border border-[#e4d4b5] bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#b78b3c]/40"
        />
        <button disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7d591c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#624311] disabled:opacity-60">
          <Plus size={17} /> Add guest
        </button>
      </form>

      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 rounded-xl border border-[#d6e5c7] bg-[#f2f8eb] px-4 py-3 text-sm text-[#3c6028]">{notice}</p>}

      <div className="mt-6 overflow-hidden rounded-3xl border border-[#e4d4b5] bg-white/70">
        {loading ? (
          <p className="p-8 text-center text-sm text-[#765f3e]">Loading guests...</p>
        ) : guests.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-serif text-2xl">Your list is ready to begin</p>
            <p className="mt-2 text-sm text-[#765f3e]">Add a name above to create the first personalized invitation.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[#eee2cc]">
            {guests.map((guest) => (
              <li key={guest.guestId} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0 flex-1">
                  {editingGuestId === guest.guestId ? (
                    <div className="flex max-w-lg gap-2">
                      <input
                        autoFocus
                        value={editingName}
                        onChange={(event) => setEditingName(event.target.value)}
                        maxLength={150}
                        aria-label={`Edit ${guest.name}`}
                        className="min-w-0 flex-1 rounded-lg border border-[#d6bd8b] bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#b78b3c]/40"
                      />
                      <button type="button" disabled={saving} onClick={() => void saveGuestName(guest.guestId)} className="rounded-lg bg-[#55783c] p-2 text-white" aria-label="Save name"><Check size={17} /></button>
                      <button type="button" onClick={() => setEditingGuestId("")} className="rounded-lg border border-[#e4d4b5] p-2" aria-label="Cancel edit"><X size={17} /></button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium">{guest.name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGuestId(guest.guestId);
                          setEditingName(guest.name);
                          setError("");
                          setNotice("");
                        }}
                        className="rounded p-1 text-[#8c6d2a] hover:bg-[#f1e7d2]"
                        aria-label={`Edit ${guest.name}`}
                      ><Pencil size={14} /></button>
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${responseStatusStyles[guest.status]}`}>
                      {guest.status === "awaiting" ? "Awaiting response" : guest.status}
                      {guest.status === "accepted" && ` · ${guest.count} ${guest.count === 1 ? "person" : "people"} attending`}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {guest.invitationSentAt && (
                    <span className="rounded-full bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-200">Sent</span>
                  )}
                  <button type="button" disabled={Boolean(copyingGuestId)} onClick={() => void copyInvitation(guest)} className="inline-flex items-center gap-2 rounded-full border border-[#d6bd8b] px-4 py-2 text-xs font-semibold text-[#6e501b] hover:bg-[#f7f0e2] disabled:cursor-wait disabled:opacity-60">
                    <Copy size={14} /> {copyingGuestId === guest.guestId ? "Copying..." : "Copy link"}
                  </button>
                  <button type="button" onClick={() => void removeGuest(guest)} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-xs text-red-800 hover:bg-red-50">
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
