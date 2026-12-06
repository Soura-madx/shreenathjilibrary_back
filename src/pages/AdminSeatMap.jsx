import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Users, Clock, Sparkles, MessageSquarePlus, Loader2 } from 'lucide-react';
import { api } from '../api.js';
import AdminNavbar from '../components/AdminNavbar.jsx';
import SeatBox from '../components/SeatBox.jsx';
import SeatModal from '../components/SeatModal.jsx';

const FILTERS = [
  ['all', 'All Seats'],
  ['available', 'Available'],
  ['demo', '2-Day Demo'],
  ['expiring', 'Expiring (3d)'],
  ['expired', 'Expired'],
];

export default function AdminSeatMap() {
  const [filter, setFilter] = useState('all');
  const [summary, setSummary] = useState(null);
  const [seats, setSeats] = useState([]);
  const [library, setLibrary] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, g, l] = await Promise.all([
        api('/seats/summary'),
        api(`/seats?filter=${filter}`),
        api('/library'),
      ]);
      setSummary(s);
      setSeats(g.seats);
      setLibrary(l.library);
      setSelected((prev) => (prev ? g.seats.find((x) => x._id === prev._id) || null : null));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const benches = [];
  for (let i = 0; i < seats.length; i += 2) benches.push(seats.slice(i, i + 2));

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-10">
      <AdminNavbar
        title={library?.name || 'Library Admin Panel'}
        subtitle="Visual Seat Map • 2-Day Demo • Instant Fee Receipts"
      />

      <main className="mx-auto max-w-5xl space-y-4 p-4">
        {/* Summary Metrics */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <div className="card p-3 text-center">
            <LayoutGrid size={17} className="mx-auto text-indigo-600" />
            <p className="mt-1 text-xl font-bold">{summary?.total_seats ?? '-'}</p>
            <p className="text-[11px] text-slate-500">Total Seats ({summary?.available_seats ?? 0} Free)</p>
          </div>
          <div className="card p-3 text-center">
            <Users size={17} className="mx-auto text-emerald-600" />
            <p className="mt-1 text-xl font-bold">{summary?.active_students ?? '-'}</p>
            <p className="text-[11px] text-slate-500">Paid Students</p>
          </div>
          <div className="card p-3 text-center">
            <Sparkles size={17} className="mx-auto text-sky-600" />
            <p className="mt-1 text-xl font-bold">{summary?.demo_students ?? 0}</p>
            <p className="text-[11px] text-slate-500">2-Day Demo</p>
          </div>
          <div className="card p-3 text-center">
            <Clock size={17} className="mx-auto text-amber-500" />
            <p className="mt-1 text-xl font-bold">
              {(summary?.expiring_soon ?? 0) + (summary?.expired ?? 0)}
            </p>
            <p className="text-[11px] text-slate-500">Due / Expired</p>
          </div>
          <Link to="/admin/website" className="card col-span-2 p-3 text-center transition hover:border-indigo-300 sm:col-span-1">
            <MessageSquarePlus size={17} className="mx-auto text-violet-600" />
            <p className="mt-1 text-xl font-bold text-violet-700">{summary?.new_enquiries ?? 0}</p>
            <p className="text-[11px] text-slate-500">New Web Enquiries</p>
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === key
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-xs bg-slate-300" />Available</span>
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-xs bg-emerald-500" />Active</span>
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-xs bg-sky-500" />2-Day Demo</span>
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-xs bg-amber-400" />Expiring (3d)</span>
          <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-xs bg-red-500" />Expired</span>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : seats.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Is filter mein koi seat nahi hai.</p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3">
            <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span className="rounded bg-slate-200 px-2 py-0.5">🚪 Entrance</span>
              <span>📖 Self-Study Reading Hall</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {benches.map((pair, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-amber-50 p-2 ring-1 ring-amber-200">
                  {pair.map((seat) => (
                    <SeatBox key={seat._id} seat={seat} filter={filter} onClick={() => setSelected(seat)} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {selected && library && (
        <SeatModal
          key={selected._id}
          seat={selected}
          library={library}
          onClose={() => setSelected(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
