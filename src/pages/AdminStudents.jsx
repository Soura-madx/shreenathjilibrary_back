import { useEffect, useMemo, useState } from 'react';
import { Loader2, MessageCircle, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api.js';
import AdminNavbar from '../components/AdminNavbar.jsx';
import {
  calculateLateFine,
  expiryInfo,
  fmtDate,
  reminderLink,
  slotLabel,
  statusText,
} from '../utils.js';

const BADGE = {
  active: 'bg-emerald-100 text-emerald-700',
  expiring: 'bg-amber-100 text-amber-800',
  expired: 'bg-red-100 text-red-700',
};

const TABS = [
  ['active', 'Active'],
  ['demo', '2-Day Demo'],
  ['overdue', 'Overdue'],
  ['vacated', 'Vacated'],
];

const PAGE_SIZE = 10;

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [library, setLibrary] = useState(null);
  const [tab, setTab] = useState('active');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/students'), api('/library')])
      .then(([s, l]) => {
        setStudents(s.students);
        setLibrary(l.library);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setPage(1);
  }, [tab, q]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return students
      .filter((s) => {
        if (tab === 'vacated') return s.status === 'vacated';
        if (s.status !== 'active') return false;
        if (tab === 'demo') return !!s.is_demo;
        if (tab === 'overdue') return expiryInfo(s.expiry_date).days_left < 0;
        return true;
      })
      .filter(
        (s) =>
          !term ||
          s.name.toLowerCase().includes(term) ||
          s.phone.includes(term) ||
          String(s.seat_number) === term
      );
  }, [students, tab, q]);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const paginated = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-10">
      <AdminNavbar
        title={library?.name || 'Students Directory'}
        subtitle={`${list.length} Students • Late Fine & Demo Tracking`}
      />

      <main className="mx-auto max-w-5xl space-y-3 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-8 text-xs"
              placeholder="Naam, phone ya seat number..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === key
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : list.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Koi student nahi mila.</p>
        ) : (
          <>
            <div className="grid gap-2.5 md:grid-cols-2">
              {paginated.map((s) => {
                const info = expiryInfo(s.expiry_date);
                const vacated = s.status === 'vacated';
                const fine = !vacated && library ? calculateLateFine(s, library) : 0;

                return (
                  <div key={s._id} className="card flex flex-col justify-between space-y-2 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-bold text-slate-900">{s.name}</p>
                          {s.is_demo && (
                            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-700">
                              DEMO
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {s.phone} • <b>Seat {s.seat_number}</b> • {slotLabel(s)}
                        </p>
                      </div>
                      {vacated ? (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          Vacated
                        </span>
                      ) : (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${BADGE[info.color_status]}`}>
                          {statusText(info)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t pt-2 text-xs text-slate-600">
                      <div>
                        Fee: <b>₹{s.fee_amount}</b>
                        {fine > 0 && (
                          <span className="ml-1 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                            +₹{fine} Late Fine
                          </span>
                        )}
                      </div>
                      <div>
                        {vacated ? 'Vacated' : 'Expiry'}:{' '}
                        <b>{fmtDate(vacated && s.vacated_at ? s.vacated_at : s.expiry_date)}</b>
                      </div>
                      {!vacated && library && (
                        <a
                          href={reminderLink(s, library)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-green px-2.5 py-1 text-[11px]"
                        >
                          <MessageCircle size={13} /> Remind
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
                <span className="text-slate-500">
                  Showing <b>{(page - 1) * PAGE_SIZE + 1}</b>–
                  <b>{Math.min(page * PAGE_SIZE, list.length)}</b> of <b>{list.length}</b>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn btn-ghost px-2 py-1 text-xs"
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>
                  <span className="px-2 font-semibold">{page} / {totalPages}</span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn btn-ghost px-2 py-1 text-xs"
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
