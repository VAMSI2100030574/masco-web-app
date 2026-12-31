import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutGrid, LogOut, PlusCircle, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mapAuthErrorMessage } from '../firebase/authService';
import StatusBanner from '../components/StatusBanner';

export default function AuthPage() {
  const {
    user,
    isAuthenticated,
    loading,
    isFirebaseConfigured,
    firebaseConfigError,
    register,
    signIn,
    signOut,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from || '/catalog';

  const [mode, setMode] = useState('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBanner(null);

    if (!isFirebaseConfigured) {
      setError(firebaseConfigError || 'Firebase is not configured.');
      return;
    }

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!displayName.trim()) {
        setError('Please enter your name for record attribution.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await register({ email, password, displayName });
        navigate(redirectPath, {
          replace: true,
          state: {
            banner: {
              variant: 'success',
              title: 'Account created',
              message: 'Welcome to the Masco Operations Portal.',
            },
          },
        });
      } else {
        await signIn({ email, password });
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    try {
      await signOut();
      setBanner({
        variant: 'info',
        title: 'Signed out',
        message: 'Your session has been securely ended.',
      });
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading authentication state&hellip;</p>
          </div>
        </div>
      </section>
    );
  }

  if (isAuthenticated && user) {
    return (
      <section className="page-section">
        <div className="container auth-wrapper">
          <div className="card" style={{ padding: '2rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                marginBottom: '1.25rem',
              }}
            >
              <div className="feature-card__icon" style={{ marginBottom: 0 }}>
                <User size={22} aria-hidden="true" />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                  Your Account
                </h1>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  Signed in via Firebase Authentication
                </p>
              </div>
            </div>

            {error && (
              <StatusBanner
                variant="error"
                title="Error"
                message={error}
                onDismiss={() => setError('')}
              />
            )}

            <dl className="detail-specs" style={{ gridTemplateColumns: '1fr' }}>
              <div>
                <dt className="detail-spec__label">Display Name</dt>
                <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                  {user.displayName || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="detail-spec__label">Email Address</dt>
                <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="detail-spec__label">Account ID (UID)</dt>
                <dd
                  className="detail-spec__value"
                  style={{ marginLeft: 0, fontFamily: 'monospace', fontSize: '0.82rem' }}
                >
                  {user.uid}
                </dd>
              </div>
            </dl>

            <div className="page-header__actions">
              <Link to="/manage" className="btn btn--primary">
                <PlusCircle size={16} aria-hidden="true" />
                Add Record
              </Link>
              <Link to="/catalog" className="btn btn--secondary">
                <LayoutGrid size={16} aria-hidden="true" />
                Browse Catalog
              </Link>
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleSignOut}
              >
                <LogOut size={16} aria-hidden="true" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container auth-wrapper">
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              className="feature-card__icon"
              style={{ margin: '0 auto 0.75rem' }}
            >
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.65rem', color: 'var(--color-primary)' }}>
              {mode === 'login' ? 'Sign In to Masco' : 'Create Masco Account'}
            </h1>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              Authenticate to create, edit, and manage catalog records.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <StatusBanner
              variant="warning"
              title="Environment configuration needed"
              message={firebaseConfigError}
            />
          )}

          {location.state?.from && (
            <StatusBanner
              variant="info"
              title="Sign in required"
              message="Please sign in or create an account to continue to your requested page."
            />
          )}

          {banner && (
            <StatusBanner
              variant={banner.variant}
              title={banner.title}
              message={banner.message}
              onDismiss={() => setBanner(null)}
            />
          )}

          {error && (
            <StatusBanner
              variant="error"
              title="Authentication Error"
              message={error}
              onDismiss={() => setError('')}
            />
          )}

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab${mode === 'signup' ? ' is-active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              {mode === 'signup' && (
                <div className="form-field">
                  <label htmlFor="auth-name" className="form-field__label">
                    Full Name <span className="form-field__required">*</span>
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="form-control"
                    autoComplete="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                  />
                </div>
              )}

              <div className="form-field">
                <label htmlFor="auth-email" className="form-field__label">
                  Email Address <span className="form-field__required">*</span>
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="form-control"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="auth-password" className="form-field__label">
                  Password <span className="form-field__required">*</span>
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="form-control"
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                />
              </div>

              {mode === 'signup' && (
                <div className="form-field">
                  <label htmlFor="auth-confirm" className="form-field__label">
                    Confirm Password <span className="form-field__required">*</span>
                  </label>
                  <input
                    id="auth-confirm"
                    type="password"
                    className="form-control"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn btn--primary btn--full btn--lg"
                disabled={submitting || !isFirebaseConfigured}
              >
                {submitting
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
