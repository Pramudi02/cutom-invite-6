/** Format each invitation's RSVP deadline for display in guest forms. */
export function formatRsvpDeadline(value?: string): string | null {
  const input = (value || "").trim();
  if (!input) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  const date = match
    ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
    : new Date(input);
  if (!Number.isFinite(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(date);
}
export function getRsvpDeadlineMessage(value?: string): string | null {
  const date = formatRsvpDeadline(value);
  return date ? `Kindly confirm your attendance by ${date}.` : null;
}
