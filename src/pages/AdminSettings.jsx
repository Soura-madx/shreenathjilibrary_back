import { useEffect, useState } from 'react';
import {
  Loader2,
  Plus,
  Trash2,
  QrCode,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../api.js';
import AdminNavbar from '../components/AdminNavbar.jsx';

const NEW_OFFER = { label: '', type: 'percent', value: 10, hours: 0, min_months: 1, new_only: false };

export default function AdminSettings() {
  const [f, setF] = useState({
    name: '',
    tagline: '',
    owner_name: '',
    upi_id: '',
    address: '',
    timings: '',
    total_seats: '',
    registration_fee: 0,
    late_fee_grace_days: 5,
    late_fee_amount: 100,
    wa_auto_enabled: true,
    wa_auto_receipt: true,
  });
  const [facilitiesText, setFacilitiesText] = useState('');
  const [plans, setPlans] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  // WhatsApp QR State
  const [wa, setWa] = useState({ status: 'disconnected', qr: null, phone: '', error: '' });
  const [waBusy, setWaBusy] = useState(false);

  // Change Password State
  const [pw, setPw] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  const fill = (library) => {
    setF({
      name: library.name || '',
      tagline: library.tagline || '',
      owner_name: library.owner_name || '',
      upi_id: library.upi_id || '',
      address: library.address || '',
      timings: library.timings || '',
      total_seats: library.total_seats || 30,
      registration_fee: library.registration_fee || 0,
      late_fee_grace_days: library.late_fee_grace_days ?? 5,
      late_fee_amount: library.late_fee_amount ?? 100,
      wa_auto_enabled: library.wa_auto_enabled !== false,
      wa_auto_receipt: library.wa_auto_receipt !== false,
    });
    setFacilitiesText((library.facilities || []).join('\n'));
    setPlans(library.slot_plans || []);
    setOffers(library.offers || []);
  };

  const fetchWaStatus = async () => {
    try {
      const status = await api('/library/whatsapp/status');
      setWa(status);
    } catch {}
  };

  useEffect(() => {
    Promise.all([api('/library'), api('/library/whatsapp/status')])
      .then(([{ library }, waStatus]) => {
        fill(library);
        setWa(waStatus);
      })
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  // Poll QR code while connecting/qr state
  useEffect(() => {
    if (wa.status === 'qr' || wa.status === 'connecting') {
      const timer = setInterval(fetchWaStatus, 3000);
      return () => clearInterval(timer);
    }
  }, [wa.status]);

  const connectWa = async (fresh = false) => {
    setWaBusy(true);
    try {
      const res = await api('/library/whatsapp/connect', { method: 'POST', body: { fresh } });
      setWa(res);
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setWaBusy(false);
    }
  };

  const disconnectWa = async () => {
    if (!window.confirm('WhatsApp bot disconnect karna hai?')) return;
    setWaBusy(true);
    try {
      const res = await api('/library/whatsapp/disconnect', { method: 'POST' });
      setWa(res);
    } finally {
      setWaBusy(false);
    }
  };

  const triggerRemindersNow = async () => {
    setWaBusy(true);
    setMsg(null);
    try {
      const res = await api('/library/whatsapp/run-reminders', { method: 'POST' });
      if (res.skipped) {
        setMsg({ type: 'err', text: `Skipped: ${res.reason}` });
      } else {
        setMsg({ type: 'ok', text: `Done! ${res.sentCount} students ko WhatsApp reminder bhej diya gaya.` });
      }
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setWaBusy(false);
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const { library } = await api('/library', {
        method: 'PUT',
        body: {
          ...f,
          total_seats: Number(f.total_seats),
          registration_fee: Number(f.registration_fee || 0),
          late_fee_grace_days: Number(f.late_fee_grace_days ?? 5),
          late_fee_amount: Number(f.late_fee_amount ?? 100),
          facilities: facilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
          slot_plans: plans.map((p) => ({
            hours: Number(p.hours),
            monthly_fee: Number(p.monthly_fee || 0),
          })),
          offers: offers.map((o) => ({
            label: o.label,
            type: o.type,
            value: Number(o.value || 0),
            hours: Number(o.hours || 0),
            min_months: Number(o.min_months || 1),
            new_only: !!o.new_only,
          })),
        },
      });
      fill(library);
      setMsg({ type: 'ok', text: 'Saari settings save ho gayi!' });
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pw.new_password !== pw.confirm_password) {
      return setPwMsg({ type: 'err', text: 'Naya password aur confirm password match nahi kar rahe' });
    }
    setPwBusy(true);
    try {
      const res = await api('/auth/change-password', {
        method: 'POST',
        body: { old_password: pw.old_password, new_password: pw.new_password },
      });
      setPwMsg({ type: 'ok', text: res.message });
      setPw({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPwMsg({ type: 'err', text: err.message });
    } finally {
      setPwBusy(false);
    }
  };

  const updPlan = (i, patch) => setPlans((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const updOffer = (i, patch) => setOffers((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-10">
      <AdminNavbar
        title="Settings & WhatsApp Bot"
        subtitle="WhatsApp QR Connect • Late Fine Rule • Website Info • Password"
      />

      <div className="mx-auto max-w-3xl space-y-5 p-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : (
          <>
            {/* 1. WHATSAPP QR AUTOMATION CARD */}
            <div className="card space-y-3 border-emerald-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <QrCode size={18} className="text-emerald-600" /> Free WhatsApp Automation (QR Link)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ek baar WhatsApp Linked Devices se QR scan karein — receipts aur reminders apne aap jayenge
                  </p>
                </div>

                {wa.status === 'connected' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 size={14} /> Connected {wa.phone ? `(+${wa.phone})` : ''}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    <XCircle size={14} /> {wa.status === 'qr' ? 'Scan QR Below' : 'Not Connected'}
                  </span>
                )}
              </div>

              {wa.status === 'qr' && wa.qr && (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 text-center">
                  <img src={wa.qr} alt="WhatsApp QR" className="h-52 w-52 rounded-lg border bg-white p-2 shadow-xs" />
                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    Apne phone me WhatsApp kholein → <b>Linked Devices</b> → <b>Link a Device</b> → Ye QR scan karein
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {wa.status !== 'connected' ? (
                  <button onClick={() => connectWa(true)} disabled={waBusy} className="btn btn-green text-xs">
                    {waBusy ? <Loader2 size={14} className="animate-spin" /> : <QrCode size={14} />}
                    Generate WhatsApp QR
                  </button>
                ) : (
                  <>
                    <button onClick={triggerRemindersNow} disabled={waBusy} className="btn btn-primary text-xs">
                      <Send size={14} /> Send Due Reminders Now
                    </button>
                    <button onClick={disconnectWa} disabled={waBusy} className="btn btn-red text-xs">
                      Disconnect WhatsApp
                    </button>
                  </>
                )}
                <button onClick={fetchWaStatus} className="btn btn-ghost text-xs">
                  <RefreshCw size={14} /> Refresh Status
                </button>
              </div>
            </div>

            {/* 2. MAIN LIBRARY, LATE FEE & WEBSITE SETTINGS FORM */}
            <form onSubmit={saveSettings} className="space-y-4">
              {/* Late Fee & Automation Toggles */}
              <div className="card space-y-3 border-amber-200">
                <h2 className="flex items-center gap-1.5 font-bold text-amber-900">
                  <AlertTriangle size={17} className="text-amber-600" /> Late Fee Rule & Auto-Send Toggles
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Grace Period (Days after expiry)</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      max="30"
                      value={f.late_fee_grace_days}
                      onChange={(e) => setF({ ...f, late_fee_grace_days: e.target.value })}
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      e.g. 5 din ke andar fee nahi bhari to extra charge lagega
                    </p>
                  </div>
                  <div>
                    <label className="label">Extra Late Charge Amount (₹)</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      value={f.late_fee_amount}
                      onChange={(e) => setF({ ...f, late_fee_amount: e.target.value })}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={f.wa_auto_receipt}
                      onChange={(e) => setF({ ...f, wa_auto_receipt: e.target.checked })}
                    />
                    Auto-Send Fee Receipt on WhatsApp
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={f.wa_auto_enabled}
                      onChange={(e) => setF({ ...f, wa_auto_enabled: e.target.checked })}
                    />
                    Daily Automatic Due/Expiry Reminders (9:30 AM)
                  </label>
                  
                </div>
              </div>

              {/* Website & Library Info */}
              <div className="card space-y-3">
                <h2 className="font-bold text-slate-900">Library & Website Information</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label">Library Name</label>
                    <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">Owner Name</label>
                    <input className="input" value={f.owner_name} onChange={(e) => setF({ ...f, owner_name: e.target.value })} required />
                  </div>
                  <div>
                    <label className="label">UPI ID</label>
                    <input className="input" value={f.upi_id} onChange={(e) => setF({ ...f, upi_id: e.target.value })} placeholder="name@upi" />
                  </div>
                  <div>
                    <label className="label">Total Seats</label>
                    <input
                      className="input"
                      type="number"
                      min="1"
                      max="1000"
                      value={f.total_seats}
                      onChange={(e) => setF({ ...f, total_seats: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Website Tagline</label>
                    <input className="input" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">Timings</label>
                    <input className="input" value={f.timings} onChange={(e) => setF({ ...f, timings: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">New Registration Fee (₹)</label>
                    <input
                      className="input"
                      type="number"
                      min="0"
                      value={f.registration_fee}
                      onChange={(e) => setF({ ...f, registration_fee: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Full Address</label>
                    <input className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Website Facilities (Ek line mein ek facility likhein)</label>
                    <textarea
                      className="input min-h-24"
                      value={facilitiesText}
                      onChange={(e) => setFacilitiesText(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Slot Plans */}
              <div className="card space-y-3">
                <h2 className="font-bold text-slate-900">Shift / Slot Plans</h2>
                {plans.map((p, i) => (
                  <div key={i} className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="label">Hours</label>
                      <input
                        className="input"
                        type="number"
                        min="1"
                        max="24"
                        value={p.hours}
                        onChange={(e) => updPlan(i, { hours: e.target.value })}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="label">Monthly Fee (₹)</label>
                      <input
                        className="input"
                        type="number"
                        min="0"
                        value={p.monthly_fee}
                        onChange={(e) => updPlan(i, { monthly_fee: e.target.value })}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlans((x) => x.filter((_, j) => j !== i))}
                      className="btn btn-red px-2.5"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setPlans((x) => [...x, { hours: '', monthly_fee: 0 }])}
                  className="btn btn-ghost w-full text-xs"
                >
                  <Plus size={15} /> Add Slot Plan
                </button>
              </div>

              {/* Discount Offers */}
              <div className="card space-y-3">
                <h2 className="font-bold text-slate-900">Discount Offers</h2>
                {offers.map((o, i) => (
                  <div key={i} className="space-y-2 rounded-lg bg-slate-50 p-2.5">
                    <div className="flex gap-2">
                      <input
                        className="input"
                        placeholder="Offer label"
                        value={o.label}
                        onChange={(e) => updOffer(i, { label: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => setOffers((x) => x.filter((_, j) => j !== i))}
                        className="btn btn-red px-2.5"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div>
                        <label className="label">Type</label>
                        <select className="input" value={o.type} onChange={(e) => updOffer(i, { type: e.target.value })}>
                          <option value="percent">% off</option>
                          <option value="flat">₹ off</option>
                          <option value="fixed">Fixed (₹)</option>
                        </select>
                      </div>
                      <div>
                        <label className="label">Value</label>
                        <input
                          className="input"
                          type="number"
                          min="0"
                          value={o.value}
                          onChange={(e) => updOffer(i, { value: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label">Hours (0=All)</label>
                        <input
                          className="input"
                          type="number"
                          min="0"
                          max="24"
                          value={o.hours}
                          onChange={(e) => updOffer(i, { hours: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="label">Min Months</label>
                        <input
                          className="input"
                          type="number"
                          min="1"
                          value={o.min_months}
                          onChange={(e) => updOffer(i, { min_months: e.target.value })}
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={!!o.new_only}
                        onChange={(e) => updOffer(i, { new_only: e.target.checked })}
                      />
                      Sirf naye admission par
                    </label>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setOffers((x) => [...x, { ...NEW_OFFER }])}
                  className="btn btn-ghost w-full text-xs"
                >
                  <Plus size={15} /> Add Offer
                </button>
              </div>

              {msg && (
                <p className={`rounded-lg p-3 text-xs font-medium ${msg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                  {msg.text}
                </p>
              )}

              <button className="btn btn-primary w-full py-2.5" disabled={saving}>
                {saving && <Loader2 size={16} className="animate-spin" />} Save All Settings
              </button>
            </form>

            {/* 3. CHANGE ADMIN PASSWORD USING OLD PASSWORD */}
            <form onSubmit={changePassword} className="card space-y-3 border-slate-300">
              <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
                <KeyRound size={17} className="text-indigo-600" /> Change Admin Password
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="label">Old Password *</label>
                  <input
                    className="input"
                    type="password"
                    value={pw.old_password}
                    onChange={(e) => setPw({ ...pw, old_password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">New Password (min 6) *</label>
                  <input
                    className="input"
                    type="password"
                    minLength={6}
                    value={pw.new_password}
                    onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Confirm New Password *</label>
                  <input
                    className="input"
                    type="password"
                    minLength={6}
                    value={pw.confirm_password}
                    onChange={(e) => setPw({ ...pw, confirm_password: e.target.value })}
                    required
                  />
                </div>
              </div>

              {pwMsg && (
                <p className={`rounded-lg p-2.5 text-xs font-medium ${pwMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                  {pwMsg.text}
                </p>
              )}

              <button className="btn btn-ghost text-xs" disabled={pwBusy}>
                {pwBusy && <Loader2 size={14} className="animate-spin" />} Update Password
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
