import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  function signOut() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="topbar">
      <nav className="nav-inner" aria-label="Main navigation">
        <Link className="brand" to={token && role === 'customer' ? '/my-parcels' : '/'}>
          <span className="brand-symbol" aria-hidden="true">↗</span>SwiftParcel
        </Link>
        {token && (
          <div className="nav-links">
            {role === 'customer' && (
              <>
                <Link to="/book" aria-current={pathname === '/book' ? 'page' : undefined}>Book a parcel</Link>
                <Link to="/my-parcels" aria-current={pathname === '/my-parcels' ? 'page' : undefined}>My Parcels</Link>
              </>
            )}
            {role === 'agent' && (
              <Link to="/agent" aria-current={pathname === '/agent' ? 'page' : undefined}>Agent Panel</Link>
            )}
            <span className="nav-name">{customer?.name}</span>
            <button className="nav-button" onClick={signOut}>Sign out</button>
          </div>
        )}
      </nav>
    </header>
  );
}
