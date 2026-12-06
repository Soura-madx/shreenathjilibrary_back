import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  Users,
  Send,
  Loader2,
  ShieldCheck,
  Wifi,
  MessageCircle,
  Instagram,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { api } from '../api.js';

const LIBRARY_HERO_IMAGE =
  'https://content.jdmagicbox.com/comp/gaya/v2/9999px631.x631.230102034928.j1v2/catalogue/the-pathshala-self-study-liberary-gaya-libraries-yysyo5tvvp.jpg';
const DEFAULT_PHONE = '9098246546';
const DEFAULT_INSTAGRAM = 'https://instagram.com';

const oneDayText = (val) =>
  String(val || '')
    .replace(/2[\s-]*day/gi, '1-Day')
    .replace(/2\s*din/gi, '1 din');

export default function PublicWebsite() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [slideIdx, setSlideIdx] = useState(0);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    preferred_shift: '24 Hours (Full Day)',
    want_demo: true,
    exam_preparing: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    api('/public/overview', { auth: false })
      .catch(() => api('/public/site', { auth: false }))
      .then((res) => setData(res))
      .catch((e) => setErrMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const lib = data?.library || {};
  const selections = data?.selections || [];

  const years = useMemo(() => {
    const set = new Set(selections.map((s) => String(s.year || '').trim()).filter(Boolean));
    return ['all', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [selections]);

  const filteredSelections = useMemo(() => {
    if (selectedYear === 'all') return selections;
    return selections.filter((s) => String(s.year || '').trim() === selectedYear);
  }, [selections, selectedYear]);

  useEffect(() => {
    setSlideIdx(0);
  }, [selectedYear, selections.length]);

  useEffect(() => {
    if (filteredSelections.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % filteredSelections.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [filteredSelections.length]);

  const activeStudent =
    filteredSelections.length > 0
      ? filteredSelections[slideIdx % filteredSelections.length]
      : null;

  const submitEnquiry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedMsg('');
    setErrMsg('');
    try {
      const res = await api('/public/enquiry', {
        method: 'POST',
        auth: false,
        body: {
          ...form,
          message: oneDayText(form.message),
        },
      });
      setSubmittedMsg(oneDayText(res.message));
      setForm({
        name: '',
        phone: '',
        preferred_shift: '24 Hours (Full Day)',
        want_demo: true,
        exam_preparing: '',
        message: '',
      });
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  const phone =
    String(lib.whatsapp_number || lib.phone || DEFAULT_PHONE)
      .replace(/\D/g, '')
      .slice(-10) || DEFAULT_PHONE;
  const waLink = `https://wa.me/91${phone}?text=${encodeURIComponent(
    `Namaste ${lib.name || 'Library'}, mujhe seat availability aur 1-Day Free Demo ke baare mein jaankari chahiye.`
  )}`;
  const igLink = lib.instagram_url || DEFAULT_INSTAGRAM;
  const mapsLink =
    lib.maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      lib.address || 'Narmadapuram Madhya Pradesh'
    )}`;
  const timingsText = lib.timings || 'Open 24 Hours (All 7 Days)';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Clean Light Top Navbar (Admin button removed) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs sm:h-10 sm:w-10">
              <BookOpen size={19} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-lg">
                {lib.name || 'Self Study Library'}
              </h1>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                Open 24 Hours • {oneDayText(lib.tagline) || 'Peaceful Self-Study Hall'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-600 hover:text-white"
            >
              <MessageCircle size={17} />
            </a>
            <a
              href={igLink}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-pink-200 bg-pink-50 text-pink-600 transition hover:bg-pink-600 hover:text-white"
            >
              <Instagram size={17} />
            </a>
            <a
              href="#enquiry"
              className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 sm:px-4 sm:text-sm"
            >
              1-Day Demo
            </a>
          </div>
        </div>
      </header>

      {/* Study Library Hero Section with Library Interior Image */}
      <section className="relative overflow-hidden bg-slate-900 px-4 py-12 text-white sm:py-16">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${LIBRARY_HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/85 to-slate-900/80" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 sm:space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/35">
              <Sparkles size={14} className="text-amber-300" /> Open 24 Hours • 1-Day Free Trial Demo
            </span>

            <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              Quiet Study Hall Built for <br />
              <span className="text-indigo-300">Serious Exam Aspirants</span>
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {oneDayText(lib.tagline) ||
                'Open 24 hours air-conditioned self-study reading room with dedicated lamps, high-speed Wi-Fi, and calm focus for UPSC, MPPSC, SSC, Banking & NEET.'}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1 sm:gap-3">
              <a
                href="#enquiry"
                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-500"
              >
                Book 1-Day Free Demo
              </a>
              <a
                href="#plans"
                className="rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20"
              >
                View Shift & Fee Plans
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-indigo-100 ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <MapPin size={16} className="text-emerald-400" /> Google Maps
              </a>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-200">
              <span className="flex items-center gap-1.5">
                <Clock size={15} className="text-indigo-300" /> {timingsText}
              </span>
              <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-emerald-300">
                <Phone size={15} className="text-emerald-400" /> +91 {phone}
              </a>
            </div>
          </div>

          {/* Right Card: Library Hall Preview + Live Seats */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-2xl">
              <div className="relative h-40 w-full sm:h-44">
                <img
                  src={LIBRARY_HERO_IMAGE}
                  alt="Self-Study Library Reading Hall"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Open 24 Hours
                </span>
                <span className="absolute bottom-2.5 right-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  1-Day Demo
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Live Seat Availability
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-indigo-50 p-3 text-center">
                    <p className="text-2xl font-extrabold text-indigo-700">
                      {lib.available_seats ?? '-'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-600">Seats Free Today</p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-3 text-center">
                    <p className="text-2xl font-extrabold text-slate-900">
                      {lib.total_seats ?? '-'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-600">Total Study Desks</p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <ShieldCheck size={15} className="shrink-0 text-indigo-600" /> Personal Charging & Desk Light
                  </p>
                  <p className="flex items-center gap-2">
                    <Wifi size={15} className="shrink-0 text-emerald-600" /> High-Speed Wi-Fi & Calm Environment
                  </p>
                  <p className="flex items-center gap-2">
                    <Users size={15} className="shrink-0 text-slate-700" /> {timingsText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Light Clean Facilities Section */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="text-center">
          <h3 className="text-2xl font-extrabold text-slate-900">Library Facilities</h3>
          <p className="mt-1 text-sm text-slate-500">
            Open 24 hours for comfortable and focused daily self-study
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(lib.facilities || []).map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <CheckCircle2 size={18} />
              </div>
              <p className="text-sm font-semibold text-slate-800">{oneDayText(item)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* GOLDEN LUXURY FRAME ONLY FOR SELECTED STUDENTS (Single Person + Auto-Slide + Year Filter + Large Photo) */}
      {selections.length > 0 && (
        <section className="border-y border-slate-200 bg-slate-100/80 px-4 py-12">
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  <Trophy size={14} className="text-amber-600" /> Hall of Fame
                </span>
                <h3 className="mt-1.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Our Selected Students
                </h3>
              </div>

              {years.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Calendar size={14} className="mr-0.5 text-slate-600" />
                  {years.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        selectedYear === yr
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'border border-slate-300 bg-white text-slate-700 hover:border-amber-400'
                      }`}
                    >
                      {yr === 'all' ? 'All Years' : yr}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {activeStudent ? (
              <div className="rounded-3xl border-2 border-amber-400/70 bg-gradient-to-br from-[#18150c] via-[#1c180e] to-[#12100a] p-5 text-amber-50 shadow-xl sm:p-7">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
                  {activeStudent.photo_url ? (
                    <img
                      src={activeStudent.photo_url}
                      alt={activeStudent.student_name}
                      className="h-44 w-44 shrink-0 rounded-2xl border-2 border-amber-400 object-cover shadow-lg sm:h-48 sm:w-44"
                    />
                  ) : (
                    <div className="flex h-44 w-44 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-400/70 bg-amber-400/15 text-5xl font-black text-amber-300 sm:h-48 sm:w-44">
                      {activeStudent.student_name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-0.5 text-xs font-bold text-amber-300">
                      <span>{activeStudent.exam_name}</span>
                      {activeStudent.year && <span>• {activeStudent.year}</span>}
                    </div>

                    <h4 className="text-2xl font-extrabold text-white sm:text-3xl">
                      {activeStudent.student_name}
                    </h4>

                    {activeStudent.rank_or_post && (
                      <p className="text-sm font-bold text-amber-300">
                        {activeStudent.rank_or_post}
                      </p>
                    )}

                    {activeStudent.testimonial && (
                      <p className="pt-1 text-xs italic leading-relaxed text-amber-100/85 sm:text-sm">
                        "{oneDayText(activeStudent.testimonial)}"
                      </p>
                    )}
                  </div>
                </div>

                {filteredSelections.length > 1 && (
                  <div className="mt-6 flex items-center justify-between border-t border-amber-400/20 pt-4">
                    <div className="flex items-center gap-1.5">
                      {filteredSelections.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Slide ${i + 1}`}
                          onClick={() => setSlideIdx(i)}
                          className={`h-2 rounded-full transition-all ${
                            i === slideIdx % filteredSelections.length
                              ? 'w-7 bg-amber-400'
                              : 'w-2 bg-amber-200/25'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Previous"
                        onClick={() =>
                          setSlideIdx(
                            (p) => (p - 1 + filteredSelections.length) % filteredSelections.length
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/10 text-amber-200 transition hover:bg-amber-400 hover:text-slate-950"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next"
                        onClick={() =>
                          setSlideIdx((p) => (p + 1) % filteredSelections.length)
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/10 text-amber-200 transition hover:bg-amber-400 hover:text-slate-950"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                Is year ke liye abhi koi selected student record nahi hai.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Light Shift & Monthly Fee Plans */}
      <section id="plans" className="mx-auto max-w-6xl px-4 py-12">
        <div className="text-center">
          <h3 className="text-2xl font-extrabold text-slate-900">Shift & Monthly Fee Plans</h3>
          <p className="mt-1 text-sm text-slate-500">
            Start with a <b>1-Day Free Demo</b> • Library is <b>Open 24 Hours</b>
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(lib.slot_plans || []).map((plan, idx) => (
            <div
              key={idx}
              className={`card flex flex-col justify-between p-6 ${
                plan.hours === 12 ? 'border-2 border-indigo-600 ring-4 ring-indigo-50' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-extrabold text-slate-900">
                    {plan.hours >= 24 ? 'Full Day (24 Hours)' : `${plan.hours} Hours Shift`}
                  </span>
                  {plan.hours === 12 && (
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      MOST POPULAR
                    </span>
                  )}
                </div>
                <p className="mt-3 text-3xl font-extrabold text-indigo-600">
                  ₹{plan.monthly_fee}
                  <span className="text-xs font-medium text-slate-500"> / month</span>
                </p>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  <li>✓ Reserved Personal Study Desk</li>
                  <li>✓ High-Speed Wi-Fi & Calm Hall</li>
                  <li>✓ Open 24 Hours Flexible Timing</li>
                </ul>
              </div>

              <a
                href="#enquiry"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    preferred_shift: plan.hours >= 24 ? '24 Hours (Full Day)' : `${plan.hours} Hours`,
                  }))
                }
                className="btn btn-primary mt-6 w-full"
              >
                Book 1-Day Demo for This Slot
              </a>
            </div>
          ))}
        </div>

        {lib.offers?.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {lib.offers.map((o, i) => (
              <span
                key={i}
                className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
              >
                🎉 {oneDayText(o.label)}: {o.type === 'percent' ? `${o.value}% OFF` : `₹${o.value} OFF`}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Enquiry & 1-Day Free Demo Section */}
      <section id="enquiry" className="bg-slate-900 px-4 py-12 text-white sm:py-14">
        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h3 className="text-2xl font-extrabold sm:text-3xl">
              Book Your <span className="text-amber-400">1-Day Free Demo</span>
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              Library open 24 hours rehti hai. Join karne se pehle 1 din aakar study environment, desk space aur Wi-Fi khud check karein.
            </p>

            <div className="space-y-3 pt-2 text-sm text-slate-200">
              {lib.address && (
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2.5 hover:text-amber-300"
                >
                  <MapPin size={18} className="mt-0.5 shrink-0 text-amber-400" />
                  <span className="inline-flex flex-wrap items-center gap-1">
                    {lib.address}
                    <ExternalLink size={13} className="inline text-amber-300" />
                  </span>
                </a>
              )}
              <a href={waLink} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 hover:text-emerald-300">
                <Phone size={18} className="shrink-0 text-emerald-400" />
                <span>+91 {phone} {lib.owner_name ? `(${lib.owner_name})` : ''}</span>
              </a>
              <p className="flex items-center gap-2.5">
                <Clock size={18} className="shrink-0 text-sky-400" />
                <span>{timingsText}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle size={15} /> WhatsApp
              </a>
              <a
                href={igLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-pink-200 ring-1 ring-white/20 hover:bg-white/20"
              >
                <Instagram size={15} /> Instagram
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-amber-200 ring-1 ring-white/20 hover:bg-white/20"
              >
                <MapPin size={15} /> Open in Maps
              </a>
            </div>
          </div>

          <form
            onSubmit={submitEnquiry}
            className="space-y-3 rounded-2xl bg-white p-5 text-slate-900 shadow-lg sm:p-6 lg:col-span-7"
          >
            <h4 className="text-lg font-bold">New Student Enquiry Form</h4>

            {submittedMsg && (
              <div className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
                ✅ {submittedMsg}
              </div>
            )}
            {errMsg && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{errMsg}</div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Full Name *</label>
                <input
                  className="input"
                  placeholder="Apna naam likhein"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">WhatsApp Number *</label>
                <input
                  className="input"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9098246546"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                  required
                />
              </div>
              <div>
                <label className="label">Preferred Shift</label>
                <select
                  className="input"
                  value={form.preferred_shift}
                  onChange={(e) => setForm({ ...form, preferred_shift: e.target.value })}
                >
                  {(lib.slot_plans || []).length > 0 ? (
                    (lib.slot_plans || []).map((p) => (
                      <option
                        key={p.hours}
                        value={p.hours >= 24 ? '24 Hours (Full Day)' : `${p.hours} Hours`}
                      >
                        {p.hours >= 24 ? '24 Hours (Full Day)' : `${p.hours} Hours Shift`} (₹{p.monthly_fee}/mo)
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="6 Hours">6 Hours Shift</option>
                      <option value="12 Hours">12 Hours Shift</option>
                      <option value="24 Hours (Full Day)">24 Hours (Full Day)</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="label">Exam Preparing For</label>
                <input
                  className="input"
                  placeholder="e.g. UPSC, MPPSC, SSC, NEET"
                  value={form.exam_preparing}
                  onChange={(e) => setForm({ ...form, exam_preparing: e.target.value })}
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-sky-50 p-2.5 text-xs font-semibold text-sky-900">
              <input
                type="checkbox"
                checked={form.want_demo}
                onChange={(e) => setForm({ ...form, want_demo: e.target.checked })}
              />
              Mujhe pehle 1-Day Free Demo chahiye
            </label>

            <div>
              <label className="label">Any Question / Timing Preference (Optional)</label>
              <input
                className="input"
                placeholder="e.g. Kal subah 9 baje visit karna hai"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <button className="btn btn-primary w-full py-3" disabled={submitting}>
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Submit Enquiry
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span>
            © {new Date().getFullYear()} {lib.name || 'Self Study Library'} • Open 24 Hours • {phone}
          </span>
          <div className="flex items-center gap-3">
            <a href={waLink} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="text-emerald-600 hover:text-emerald-700">
              <MessageCircle size={17} />
            </a>
            <a href={igLink} target="_blank" rel="noreferrer" aria-label="Instagram" className="text-pink-600 hover:text-pink-700">
              <Instagram size={17} />
            </a>
            <a href={mapsLink} target="_blank" rel="noreferrer" aria-label="Google Maps" className="text-indigo-600 hover:text-indigo-700">
              <MapPin size={17} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}