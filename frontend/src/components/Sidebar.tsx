import { NavLink } from 'react-router';
import type { User } from '../lib/types';
import { Brand } from './Brand';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? 'bg-mint text-forest' : 'text-white/80 hover:bg-white/10 hover:text-white'
  }`;

/** The dark navigation column: brand, sections, and the signed-in person. */
export function Sidebar({ user, onLogout, onNavigate }: { user: User; onLogout: () => void; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-forest px-4 py-6 text-white">
      <div className="px-3">
        <Brand light />
      </div>

      <nav className="mt-8 space-y-1" aria-label="Main">
        <NavLink to="/events" className={linkClass} onClick={onNavigate}>
          Events
        </NavLink>
        <NavLink to="/bookings" className={linkClass} onClick={onNavigate}>
          My bookings
        </NavLink>
        {user.role === 'ADMIN' && (
          <NavLink to="/admin" className={linkClass} onClick={onNavigate}>
            Admin
          </NavLink>
        )}
      </nav>

      <div className="mt-auto border-t border-white/10 pt-4">
        <p className="truncate px-3 text-sm font-semibold">{user.name}</p>
        <p className="truncate px-3 text-xs text-white/60">{user.email}</p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
