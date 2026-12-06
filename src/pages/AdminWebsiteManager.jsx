import { useEffect, useState } from 'react';
import {
  Trophy,
  MessageSquarePlus,
  Plus,
  Trash2,
  Loader2,
  Phone,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../api.js';
import AdminNavbar from '../components/AdminNavbar.jsx';
import { fmtDate } from '../utils.js';

export default function AdminWebsiteManager() {
  const [tab, setTab] = useState('enquiries'); // 'enquiries' | 'selections'
  const [enquiries, setEnquiries] = useState([]);
  const [selections, setSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  // Add Selected Student Form
  const [sf, setSf] = useState({
    student_name: '',
    exam_name: '',
    rank_or_post: '',
    year: '2026',
    photo_url: '',
    testimonial: '',
  });

  const load = async () => {
    try {
      const [enqRes, selRes] = await Promise.all([
        api('/library/enquiries'),
        api('/library/selections'),
      ]);
      setEnquiries(enqRes.enquiries);
      setSelections(selRes.selections);
    } catch (e) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Resize & convert uploaded photo to lightweight base64 JPEG
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 320;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > maxSize) {
            h = Math.round((h * maxSize) / w);
            w = maxSize;
          }
        } else if (h > maxSize) {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        setSf((prev) => ({ ...prev, photo_url: canvas.toDataURL('image/jpeg', 0.82) }));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const addSelection = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await api('/library/selections', { method: 'POST', body: sf });
      setMsg({ type: 'ok', text: `${sf.student_name} website par add ho gaye!` });
      setSf({
        student_name: '',
        exam_name: '',
        rank_or_post: '',
        year: '2026',
        photo_url: '',
        testimonial: '',
      });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const deleteSelection = async (id) => {
    if (!window.confirm('Is selection card ko website se hatana hai?')) return;
    try {
      await api(`/library/selections/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    }
  };

  const updateEnquiryStatus = async (id, status) => {
    try {
      await api(`/library/enquiries/${id}`, { method: 'PATCH', body: { status } });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    }
  };

  const deleteEnquiry = async (id) => {
    if (!window.confirm('Enquiry delete karni hai?')) return;
    try {
      await api(`/library/enquiries/${id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setMsg({ type: 'err', text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-10">
      <AdminNavbar
        title="Website & Student Enquiries"
        subtitle="Manage New Enquiries & Selected Students Gallery"
      />

      <main className="mx-auto max-w-5xl space-y-4 p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('enquiries')}
            className={`btn text-xs ${tab === 'enquiries' ? 'btn-primary' : 'btn-ghost'}`}
          >
            <MessageSquarePlus size={15} /> Student Enquiries ({enquiries.length})
          </button>
          <button
            onClick={() => setTab('selections')}
            className={`btn text-xs ${tab === 'selections' ? 'btn-primary' : 'btn-ghost'}`}
          >
            <Trophy size={15} /> Selected Students ({selections.length})
          </button>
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
        ) : tab === 'enquiries' ? (
          <div className="space-y-3">
            {enquiries.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-500">Abhi koi website enquiry nahi aayi hai.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {enquiries.map((enq) => (
                  <div key={enq._id} className="card space-y-2.5 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">{enq.name}</h3>
                          {enq.want_demo && (
                            <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-sky-800">
                              2-Day Demo
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                          <Phone size={12} /> {enq.phone} • <b>{enq.preferred_shift}</b>
                        </p>
                        {enq.exam_preparing && (
                          <p className="text-[11px] text-indigo-600">Exam: {enq.exam_preparing}</p>
                        )}
                      </div>

                      <select
                        className="input w-auto py-1 text-xs"
                        value={enq.status}
                        onChange={(e) => updateEnquiryStatus(enq._id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="joined">Joined</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    {enq.message && (
                      <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">"{enq.message}"</p>
                    )}

                    <div className="flex items-center justify-between border-t pt-2 text-[11px] text-slate-400">
                      <span>{fmtDate(enq.createdAt)}</span>
                      <div className="flex gap-2">
                        <a
                          href={`https://wa.me/91${enq.phone}?text=${encodeURIComponent(
                            `Namaste ${enq.name} ji, hamari library mein aapki enquiry ke liye sampark kar rahe hain. Aap kal 2-Day Free Demo ke liye aa sakte hain.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-green px-2.5 py-1 text-[11px]"
                        >
                          WhatsApp Reply
                        </a>
                        <button
                          onClick={() => deleteEnquiry(enq._id)}
                          className="btn btn-red px-2 py-1 text-[11px]"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* SELECTED STUDENTS MANAGER */
          <div className="space-y-5">
            <form onSubmit={addSelection} className="card space-y-3 border-amber-200">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Trophy size={16} className="text-amber-500" /> Add Selected Student to Website
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Student Name *</label>
                  <input
                    className="input"
                    placeholder="e.g. Abhishek Dubey"
                    value={sf.student_name}
                    onChange={(e) => setSf({ ...sf, student_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Exam Name *</label>
                  <input
                    className="input"
                    placeholder="e.g. MPPSC / SSC CGL / NEET"
                    value={sf.exam_name}
                    onChange={(e) => setSf({ ...sf, exam_name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label">Post / Rank</label>
                  <input
                    className="input"
                    placeholder="e.g. Selected — Sub Inspector / AIR 45"
                    value={sf.rank_or_post}
                    onChange={(e) => setSf({ ...sf, rank_or_post: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Selection Year</label>
                  <input
                    className="input"
                    placeholder="2026"
                    value={sf.year}
                    onChange={(e) => setSf({ ...sf, year: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Student Photo (Upload from Phone/PC)</label>
                  <label className="btn btn-ghost w-full cursor-pointer text-xs">
                    <Upload size={14} /> {sf.photo_url ? 'Photo Selected ✅' : 'Choose Photo'}
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                </div>
                <div>
                  <label className="label">Short Feedback / Message (Optional)</label>
                  <input
                    className="input"
                    placeholder="e.g. Best peaceful library for self study"
                    value={sf.testimonial}
                    onChange={(e) => setSf({ ...sf, testimonial: e.target.value })}
                  />
                </div>
              </div>

              {sf.photo_url && (
                <div className="flex items-center gap-3">
                  <img src={sf.photo_url} alt="Preview" className="h-14 w-14 rounded-full object-cover ring-2 ring-amber-400" />
                  <span className="text-xs text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={14} /> Photo ready to publish
                  </span>
                </div>
              )}

              <button className="btn btn-primary" disabled={busy}>
                {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
                Publish on Website
              </button>
            </form>

            {/* Published Selections Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {selections.map((sel) => (
                <div key={sel._id} className="card flex items-start justify-between gap-2 p-3.5">
                  <div className="flex items-center gap-3">
                    {sel.photo_url ? (
                      <img src={sel.photo_url} alt={sel.student_name} className="h-12 w-12 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                        {sel.student_name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-slate-900">{sel.student_name}</p>
                      <p className="text-xs font-semibold text-indigo-600">{sel.exam_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {sel.rank_or_post} ({sel.year})
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteSelection(sel._id)}
                    className="btn btn-red p-1.5"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
