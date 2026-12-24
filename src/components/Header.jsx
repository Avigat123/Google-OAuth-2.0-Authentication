import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function formatDate() {
  return new Date()
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
}

export function Header() {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = () => {
    signOut();
    navigate('/login');
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="wordmark" aria-label="Margins home">
          Margins<span className="wordmark-dot">.</span>
        </Link>

        <div className="header-meta">
          <span>{formatDate()}</span>
          <span className="header-meta-sep">—</span>
          <span>
            {isAuthenticated ? `${user.name} · active` : location.pathname}
          </span>
        </div>

        <nav className="header-nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
          >
            Home
          </NavLink>
          {isAuthenticated ? (
            <button type="button" className="nav-item nav-item--btn" onClick={handleSignOut}>
              Sign out
            </button>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
              >
                Sign in
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
              >
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
