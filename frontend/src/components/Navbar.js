import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';
import {
  BrandLogoIcon,
  BriefcaseIcon,
  FileTextIcon,
  UsersIcon,
  LogoutIcon,
  MenuIcon,
  XIcon
} from './Icons';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`;

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand-link">
          <span className="brand-badge">
            <BrandLogoIcon size={20} />
          </span>
          <span>JobPortal</span>
        </Link>

        <div className="nav-desktop">
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={navLinkClass}>
              <BriefcaseIcon width={16} height={16} />
              Browse Jobs
            </NavLink>
            {user?.role === 'candidate' && (
              <NavLink to="/my-applications" className={navLinkClass}>
                <FileTextIcon width={16} height={16} />
                My Applications
              </NavLink>
            )}
            {user?.role === 'recruiter' && (
              <NavLink to="/recruiter/dashboard" className={navLinkClass}>
                <UsersIcon width={16} height={16} />
                Recruiter Hub
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <div className="user-pill">
                  <span className="user-avatar">{getInitials(user.name)}</span>
                  <div className="user-meta">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role">{user.role}</span>
                  </div>
                </div>
                <button type="button" onClick={handleLogout} className="btn btn-secondary btn-sm">
                  <LogoutIcon width={15} height={15} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <XIcon width={20} height={20} /> : <MenuIcon width={20} height={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className={navLinkClass}>
            <BriefcaseIcon width={16} height={16} />
            Browse Jobs
          </NavLink>
          {user?.role === 'candidate' && (
            <NavLink to="/my-applications" className={navLinkClass}>
              <FileTextIcon width={16} height={16} />
              My Applications
            </NavLink>
          )}
          {user?.role === 'recruiter' && (
            <NavLink to="/recruiter/dashboard" className={navLinkClass}>
              <UsersIcon width={16} height={16} />
              Recruiter Hub
            </NavLink>
          )}

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {user ? (
              <>
                <div className="user-pill" style={{ alignSelf: 'flex-start' }}>
                  <span className="user-avatar">{getInitials(user.name)}</span>
                  <div className="user-meta">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role">{user.role}</span>
                  </div>
                </div>
                <button type="button" onClick={handleLogout} className="btn btn-secondary btn-block">
                  <LogoutIcon width={15} height={15} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-block">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-block">Create an account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
