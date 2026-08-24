import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';

const roleHome = { DONOR: '/donor/dashboard', NGO: '/ngo/dashboard', ADMIN: '/admin/dashboard' };
const roleLinks = {
  DONOR: [
    { to: '/donor/dashboard', label: 'Dashboard' },
    { to: '/donor/donations', label: 'My Donations' },
    { to: '/donor/requests', label: 'Requests' },
  ],
  NGO: [
    { to: '/ngo/dashboard', label: 'Dashboard' },
    { to: '/ngo/food', label: 'Browse Food' },
    { to: '/ngo/requests', label: 'My Requests' },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/donations', label: 'Donations' },
    { to: '/admin/requests', label: 'Requests' },
    { to: '/admin/analytics', label: 'Analytics' },
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = user ? roleLinks[user.role] || [] : [];

  return (
    <header className="sticky top-0 z-40 bg-cream-50/90 backdrop-blur border-b border-brand-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to={user ? roleHome[user.role] : '/'} className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-full bg-brand-600 flex items-center justify-center text-white">
            <Leaf size={18} />
          </div>
          <span className="font-display text-xl font-semibold text-brand-900">FoodLink</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {!user &&
            [
              { to: '/about', label: 'About' },
              { to: '/how-it-works', label: 'How It Works' },
              { to: '/contact', label: 'Contact' },
            ].map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-sm font-medium transition ${
                    isActive ? 'bg-brand-100 text-brand-800' : 'text-brand-700 hover:bg-brand-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          {user &&
            links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-sm font-medium transition ${
                    isActive ? 'bg-brand-100 text-brand-800' : 'text-brand-700 hover:bg-brand-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <NotificationDropdown />
              <Link
                to={`/${user.role.toLowerCase()}/profile`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-brand-50 text-sm text-brand-800 font-medium"
              >
                <span className="w-7 h-7 rounded-full bg-brand-200 text-brand-800 flex items-center justify-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                {user.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="btn-ghost !px-3" aria-label="Log out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2 text-brand-800" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle menu">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="md:hidden border-t border-brand-100 bg-cream-50 px-4 py-3 flex flex-col gap-1">
          {(user ? links : [
            { to: '/about', label: 'About' },
            { to: '/how-it-works', label: 'How It Works' },
            { to: '/contact', label: 'Contact' },
          ]).map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg text-sm font-medium text-brand-800 hover:bg-brand-50">
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to={`/${user.role.toLowerCase()}/profile`} onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg text-sm font-medium text-brand-800 hover:bg-brand-50 flex items-center gap-2">
                <User size={16} /> Profile
              </NavLink>
              <NavLink to="/notifications" onClick={() => setMobileOpen(false)} className="px-3 py-2.5 rounded-lg text-sm font-medium text-brand-800 hover:bg-brand-50">
                Notifications
              </NavLink>
              <button onClick={handleLogout} className="mt-1 btn-secondary w-full">Log out</button>
            </>
          ) : (
            <div className="flex gap-2 mt-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">Log in</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
