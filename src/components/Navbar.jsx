import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Boxes,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      closeMenu();
      navigate('/');
    } catch {
      closeMenu();
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={closeMenu}>
          <span className="navbar__brand-mark" aria-hidden="true">
            <Boxes size={20} />
          </span>
          <span>
            Masco
            <span className="navbar__brand-sub">Operations Portal</span>
          </span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>

        <nav
          id="primary-navigation"
          className={`navbar__nav${menuOpen ? ' is-open' : ''}`}
          aria-label="Primary navigation"
        >
          <NavLink to="/" end className="navbar__link" onClick={closeMenu}>
            <Home size={16} aria-hidden="true" />
            Home
          </NavLink>
          <NavLink to="/catalog" className="navbar__link" onClick={closeMenu}>
            <LayoutGrid size={16} aria-hidden="true" />
            Catalog
          </NavLink>
          <NavLink to="/manage" className="navbar__link" onClick={closeMenu}>
            <PlusCircle size={16} aria-hidden="true" />
            Add Record
          </NavLink>

          <div className="navbar__actions">
            {isAuthenticated ? (
              <>
                <Link
                  to="/auth"
                  className="navbar__user-pill"
                  onClick={closeMenu}
                  title={`Signed in as ${user.email}`}
                >
                  <User size={15} aria-hidden="true" />
                  <span>{user.displayName || user.email}</span>
                </Link>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={handleSignOut}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="btn btn--primary btn--sm"
                onClick={closeMenu}
              >
                <LogIn size={15} aria-hidden="true" />
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
