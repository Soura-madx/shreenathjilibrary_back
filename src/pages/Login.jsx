import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Loader2, ArrowLeft } from 'lucide-react';
import { api } from '../api.js';

export default function Login() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (localStorage.getItem('owner_token')) {
    return <Navigate to="/admin" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        auth: false,
        body: { identifier, password },
      });
      localStorage.setItem('owner_token', data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <BookOpen size={24} />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Library Admin Login</h1>
          <p className="text-xs text-slate-500">Manage Seats, Fees, WhatsApp & Website</p>
        </div>

        <div>
          <label className="label">Phone ya Email</label>
          <input
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="9000000001"
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error && <p className="rounded-lg bg-red-50 p-2.5 text-xs font-medium text-red-600">{error}</p>}

        <button className="btn btn-primary w-full" disabled={loading}>
          {loading && <Loader2 size={16} className="animate-spin" />} Login to Admin Panel
        </button>

        <div className="pt-2 text-center">
          <Link to="/" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600">
            <ArrowLeft size={13} /> Back to Library Website
          </Link>
        </div>
      </form>
    </div>
  );
}
