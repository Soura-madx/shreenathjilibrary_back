const SEG = {
  active: 'bg-emerald-500',
  expiring: 'bg-amber-400',
  expired: 'bg-red-500',
  demo: 'bg-sky-500',
};

export default function SeatBox({ seat, onClick, filter }) {
  const focus = filter === 'expiring' || filter === 'expired' || filter === 'demo';

  const segColor = (h) => {
    if (!h) return 'bg-slate-200';
    const key = h.is_demo && h.color_status !== 'expired' ? 'demo' : h.color_status;
    if (!focus) return SEG[key];
    const match =
      (filter === 'demo' && h.is_demo) ||
      (filter !== 'demo' && h.color_status === filter);
    return match ? SEG[key] : `${SEG[key]} opacity-25`;
  };

  const statuses = seat.students.map((s) =>
    s.is_demo && s.color_status !== 'expired' ? 'demo' : s.color_status
  );
  let chairStatus = null;
  if (focus) {
    chairStatus = statuses.includes(filter) ? filter : null;
  } else if (statuses.includes('expired')) chairStatus = 'expired';
  else if (statuses.includes('expiring')) chairStatus = 'expiring';
  else if (statuses.includes('demo')) chairStatus = 'demo';
  else if (statuses.length) chairStatus = 'active';

  const chair = chairStatus ? SEG[chairStatus] : 'bg-slate-300';
  const label = seat.is_empty
    ? 'Free'
    : seat.has_demo
    ? 'Demo'
    : seat.is_fully_occupied
    ? 'Full'
    : `${seat.free_hours}h free`;

  return (
    <button onClick={onClick} className="flex w-full flex-col items-center transition active:scale-95">
      <div className="w-full rounded-md border border-amber-300 bg-white px-1 pb-1 pt-0.5 shadow-2xs">
        <p className="text-center text-sm font-bold leading-tight text-slate-800">{seat.seat_number}</p>
        <div className="mt-0.5 flex h-2 w-full gap-px overflow-hidden rounded-xs">
          {seat.hours.map((h, i) => (
            <span key={i} className={`flex-1 ${segColor(h)}`} />
          ))}
        </div>
      </div>
      <div className={`h-3.5 w-3/5 rounded-b-xl rounded-t-xs ${chair}`} />
      <span className="mt-0.5 text-[10px] leading-none text-slate-500">{label}</span>
    </button>
  );
}
