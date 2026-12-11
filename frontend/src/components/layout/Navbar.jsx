import { NavLink } from 'react-router-dom';
import { MapPin, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';

const Navbar = ({ children }) => {
  const { user, logout } = useAuth();

  const links =
    user.role === 'client'
      ? [
          { to: '/client', label: 'Tableau de bord', end: true },
          { to: '/client/sites', label: 'Mes sites' },
          { to: '/client/interventions', label: 'Interventions' },
        ]
      : [
          { to: '/technician', label: 'Mon espace', end: true },
          { to: '/technician/nearby', label: 'À proximité' },
          { to: '/technician/interventions', label: 'Mes missions' },
        ];

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <div className="navbar-brand">
            <span className="navbar-logo">
              <MapPin size={18} />
            </span>
            <span className="navbar-title">GeoAssist</span>
          </div>

          <nav className="navbar-links">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link-active' : 'nav-link'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="navbar-user">
            <span className="user-badge">
              {user.name} ({user.role})
            </span>
            <button type="button" className="btn-secondary btn-sm" onClick={logout}>
              <LogOut size={15} />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="page-container">{children}</main>
    </div>
  );
};

export default Navbar;
