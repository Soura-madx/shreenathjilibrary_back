import { useEffect, useState } from 'react';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api.js';
import AdminNavbar from '../components/AdminNavbar.jsx';
import { fmtDate, todayInput } from '../utils.js';

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function AdminPayments() {
  const [month, setMonth] = useState(todayInput().slice(0, 7));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [sendingId, setSendingId] = useState(null);

  const load = () => {
    if (!month) return;
    setLoading(true);
    api(`/payments/report?month=${month}`)
      .then((r) => setReport(r))
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [month]);

  const resendReceipt = async (paymentId) => {
    setSendingId(paymentId);
    setMsg(null);
    try {
      const res = await api(`/payments/${paymentId}/resend-receipt`, { method: 'POST' });
      setMsg({ type: 'ok', text: res.message });
      load();
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-10">
      <AdminNavbar title="Payments & Receipts" subtitle="Monthly Fee Collection & WhatsApp Receipts" />

      <main className="mx-auto max-w-4xl space-y-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-700">Monthly Collection Report</h2>
          <input
            type="month"
            className="input w-auto"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>

        {msg && (
          <p className={`rounded-lg p-3 text-xs font-medium ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : (
          report && (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="card p-3 text-center">
                  <p className="text-xl font-bold text-indigo-600">{inr(report.total)}</p>
                  <p className="text-[11px] text-slate-500">Total ({report.count} receipts)</p>
                </div>
                <div className="card p-3 text-center">
                  <p className="text-xl font-bold text-emerald-600">{inr(report.admission_total)}</p>
                  <p className="text-[11px] text-slate-500">New Admissions</p>
                </div>
                <div className="card p-3 text-center">
                  <p className="text-xl font-bold text-amber-600">{inr(report.renewal_total)}</p>
                  <p className="text-[11px] text-slate-500">Renewals</p>
                </div>
                <div className="card p-3 text-center">
                  <p className="text-xl font-bold text-rose-600">{inr(report.late_fee_total)}</p>
                  <p className="text-[11px] text-slate-500">Late Fines Collected</p>
                </div>
              </div>

              {report.payments.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">Is mahine koi payment nahi hui.</p>
              ) : (
                <div className="space-y-2">
                  {report.payments.map((p) => (
                    <div key={p._id} className="card flex flex-wrap items-center justify-between gap-2 p-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {p.receipt_no || 'REC'}
                          </span>
                          <p className="truncate text-sm font-bold">{p.student_name}</p>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Seat {p.seat_number} • {fmtDate(p.paid_on)} • Till {fmtDate(p.new_expiry)} • {p.payment_mode || 'Cash'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{inr(p.amount)}</p>
                          {p.late_fee_included > 0 && (
                            <p className="text-[10px] font-semibold text-rose-600">
                              (Incl. ₹{p.late_fee_included} fine)
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => resendReceipt(p._id)}
                          disabled={sendingId === p._id}
                          className={`btn px-2.5 py-1.5 text-xs ${
                            p.receipt_sent ? 'btn-ghost text-emerald-700' : 'btn-green'
                          }`}
                          title="Send / Resend WhatsApp Receipt"
                        >
                          {sendingId === p._id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : p.receipt_sent ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <Send size={13} />
                          )}
                          {p.receipt_sent ? 'Sent' : 'Send Receipt'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
}
