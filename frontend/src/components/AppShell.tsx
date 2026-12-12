import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { Brand } from './Brand';
import { Sidebar } from './Sidebar';

/**
 * Fixed sidebar on wide screens; on small screens a top bar with a menu
 * button that slides the same sidebar in from the left.
 */
export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const signOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <header className="relative z-30 flex items-center justify-between bg-forest px-4 py-3 md:hidden">
        <Brand light />
        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-white hover:bg-white/10"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </header>

      {open && <div className="fixed inset-0 z-20 bg-ink/40 md:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar user={user} onLogout={signOut} onNavigate={() => setOpen(false)} />
      </aside>

      <main className="md:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
