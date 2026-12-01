type GuestStatsProps = {
  totalAttending: number;
  sent: number;
  awaiting: number;
  pending: number;
  accepted: number;
  declined: number;
  className?: string;
};

export default function GuestStats({
  totalAttending,
  sent,
  awaiting,
  pending,
  accepted,
  declined,
  className = "",
}: GuestStatsProps) {
  return (
    <div className={`grid w-full grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6 ${className}`}>
      <div className="rounded-2xl border border-[#7d591c] bg-gradient-to-br from-[#7d591c] to-[#a47b31] px-4 py-3 text-white shadow-md">
        <p className="text-xs text-white/80">Total attending</p>
        <p className="mt-1 text-2xl font-semibold">{totalAttending}</p>
      </div>
      <div className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
        <p className="text-xs text-blue-700">Sent</p>
        <p className="mt-1 text-2xl font-semibold text-blue-900">{sent}</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <p className="text-xs text-slate-600">Awaiting response</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{awaiting}</p>
      </div>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-xs text-amber-700">Pending</p>
        <p className="mt-1 text-2xl font-semibold text-amber-900">{pending}</p>
      </div>
      <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3">
        <p className="text-xs text-green-700">Accepted</p>
        <p className="mt-1 text-2xl font-semibold text-green-900">{accepted}</p>
      </div>
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3">
        <p className="text-xs text-red-700">Declined</p>
        <p className="mt-1 text-2xl font-semibold text-red-900">{declined}</p>
      </div>
    </div>
  );
}
