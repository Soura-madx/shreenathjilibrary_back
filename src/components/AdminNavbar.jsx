import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  IndianRupee,
  Globe,
  Settings,
  LogOut,
  BookOpen,
  ExternalLink,
} from 'lucide-react';

const NAV = [
  { to: '/admin', label: 'Seat Map', icon: LayoutGrid },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: IndianRupee },
  { to: '/admin/website', label: 'Website & Enquiries', icon: Globe },
  { to: '/admin/settings', label: 'Settings & WA', icon: Settings },
];

export default function AdminNavbar({ title, subtitle }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('owner_token');
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <BookOpen size={18} />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {title || 'Library Admin Panel'}
              </h1>
              {subtitle && <p className="truncate text-[11px] text-slate-500">{subtitle}</p>}
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 lg:flex">
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              target="_blank"
              className="btn btn-ghost px-2.5 py-1.5 text-xs"
              title="Open Public Website"
            >
              <ExternalLink size={14} /> <span className="hidden sm:inline">Live Site</span>
            </Link>
            <button
              onClick={logout}
              className="btn btn-red px-2.5 py-1.5 text-xs"
              title="Logout"
            >
              <LogOut size={14} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-slate-200 bg-white py-1 lg:hidden">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold ${
                active ? 'text-indigo-600' : 'text-slate-500'
              }`}
            >
              <Icon size={17} />
              <span className="truncate">{label.split(' ')[0]}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
