import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Database,
  LayoutGrid,
  Lock,
  PlusCircle,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBanner from '../components/StatusBanner';

const capabilities = [
  {
    icon: Database,
    title: 'Real-Time Cloud Firestore',
    text: 'All Masco product and service records are persisted in Cloud Firestore with structured metadata and timestamps.',
  },
  {
    icon: Search,
    title: 'Search & Category Filters',
    text: 'Quickly locate items by title, SKU, location, category, or lifecycle status across desktop and mobile.',
  },
  {
    icon: Lock,
    title: 'Owner-Scoped Security',
    text: 'Firebase Authentication secures write operations; Firestore rules restrict edits and deletes to record owners.',
  },
  {
    icon: Smartphone,
    title: 'Responsive & Accessible',
    text: 'Built with semantic HTML5, WCAG AA contrast, keyboard focus states, and mobile-first CSS layouts.',
  },
];

export default function HomePage() {
  const { isAuthenticated, isFirebaseConfigured, firebaseConfigError } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="hero__eyebrow">
              <ShieldCheck size={14} aria-hidden="true" />
              Masco Case Study &bull; Serverless Portal
            </span>
            <h1 className="hero__title">
              Unified Catalog &amp; Operations Hub for Masco Solutions
            </h1>
            <p className="hero__subtitle">
              Browse architectural hardware, smart plumbing fixtures, modular
              cabinetry, and field engineering services. Authenticated team
              members can create, update, and retire records directly in Cloud
              Firestore.
            </p>
            <div className="hero__actions">
              <Link to="/catalog" className="btn btn--accent btn--lg">
                <LayoutGrid size={18} aria-hidden="true" />
                Explore Catalog
              </Link>
              <Link
                to={isAuthenticated ? '/manage' : '/auth'}
                className="btn btn--secondary btn--lg"
              >
                <PlusCircle size={18} aria-hidden="true" />
                {isAuthenticated ? 'Add New Record' : 'Sign In to Manage'}
              </Link>
            </div>
          </div>

          <aside className="hero__panel" aria-label="Portal summary">
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              Platform Architecture Snapshot
            </h2>
            <p
              style={{
                margin: '0.5rem 0 0',
                fontSize: '0.9rem',
                color: 'rgba(255,255,255,0.82)',
              }}
            >
              Designed for rapid serverless deployment on Netlify with zero
              dedicated backend servers to maintain.
            </p>
            <div className="hero__stat-grid">
              <div className="hero__stat">
                <div className="hero__stat-value">5 Views</div>
                <div className="hero__stat-label">SPA Wireframe Routes</div>
              </div>
              <div className="hero__stat">
                <div className="hero__stat-value">CRUD</div>
                <div className="hero__stat-label">Firestore Persistence</div>
              </div>
              <div className="hero__stat">
                <div className="hero__stat-value">Auth</div>
                <div className="hero__stat-label">Email &amp; Password</div>
              </div>
              <div className="hero__stat">
                <div className="hero__stat-value">Rules</div>
                <div className="hero__stat-label">Owner Write Guards</div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {!isFirebaseConfigured && (
            <StatusBanner
              variant="warning"
              title="Environment configuration needed"
              message={firebaseConfigError}
            />
          )}

          <h2 className="section-heading">Why the Masco Portal Works</h2>
          <p className="section-subheading">
            A streamlined workflow for public catalog discovery and secure
            internal record management.
          </p>

          <div className="features-grid">
            {capabilities.map(({ icon: Icon, title, text }) => (
              <article key={title} className="card feature-card">
                <div className="feature-card__icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <h3 className="feature-card__title">{title}</h3>
                <p className="feature-card__text">{text}</p>
              </article>
            ))}
          </div>

          <div className="cta-band">
            <div>
              <h2 className="section-heading" style={{ marginBottom: '0.25rem' }}>
                Ready to inspect or manage live records?
              </h2>
              <p className="section-subheading" style={{ marginBottom: 0 }}>
                Open the searchable catalog or sign in to create and edit Masco
                entries with real-time validation.
              </p>
            </div>
            <div className="page-header__actions">
              <Link to="/catalog" className="btn btn--primary">
                Open Catalog
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/auth" className="btn btn--secondary">
                Account &amp; Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
