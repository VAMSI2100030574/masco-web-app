import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit3,
  MapPin,
  Package,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { deleteItem, getItemById } from '../firebase/dbService';
import { useAuth } from '../context/AuthContext';
import StatusBanner from '../components/StatusBanner';

function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '£0.00';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(amount);
}

function formatDate(date) {
  if (!date) return 'Pending sync';
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isFirebaseConfigured, firebaseConfigError } =
    useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!isFirebaseConfigured) {
        setLoading(false);
        setError(firebaseConfigError || 'Firebase is not configured.');
        return;
      }

      setLoading(true);
      setError('');
      try {
        const result = await getItemById(id);
        if (!active) return;
        setItem(result);
        setImageError(false);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Unable to load this record.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [id, isFirebaseConfigured, firebaseConfigError]);

  useEffect(() => {
    if (!confirmOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOpen]);

  const isOwner = Boolean(isAuthenticated && user && item && item.ownerId === user.uid);

  const handleDelete = async () => {
    if (!item || !isOwner) return;
    setDeleting(true);
    setError('');
    try {
      await deleteItem(item.id);
      navigate('/catalog', {
        replace: true,
        state: {
          banner: {
            variant: 'success',
            title: 'Record deleted',
            message: `"${item.title}" has been removed from Cloud Firestore.`,
          },
        },
      });
    } catch (err) {
      setConfirmOpen(false);
      setError(err?.message || 'Failed to delete record. Verify ownership rules.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading record details&hellip;</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/catalog">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{item ? item.title : 'Record Details'}</span>
        </nav>

        {error && (
          <StatusBanner
            variant="error"
            title="Error loading record"
            message={error}
          />
        )}

        {!item ? (
          <div className="empty-state">
            <Package
              className="empty-state__icon"
              size={44}
              aria-hidden="true"
            />
            <h1 className="empty-state__title">Record not found</h1>
            <p className="empty-state__text">
              This Masco item may have been deleted or the URL may be incorrect.
            </p>
            <Link to="/catalog" className="btn btn--primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Catalog
            </Link>
          </div>
        ) : (
          <div className="detail-layout">
            <div className="card detail-media">
              {item.imageUrl && !imageError ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="item-card__placeholder" aria-hidden="true">
                  <Package size={64} />
                  <span style={{ fontSize: '0.9rem' }}>{item.category}</span>
                </div>
              )}
            </div>

            <div className="card detail-card">
              <div className="item-card__meta" style={{ marginBottom: '0.75rem' }}>
                <span className="badge badge--category">{item.category}</span>
                <span
                  className={`badge badge--${item.status.toLowerCase()}`}
                >
                  {item.status}
                </span>
                {isOwner && (
                  <span className="badge badge--owner">
                    <UserCheck size={12} aria-hidden="true" />
                    Owner
                  </span>
                )}
              </div>

              <h1
                style={{
                  margin: '0 0 0.25rem',
                  fontSize: '1.75rem',
                  lineHeight: 1.2,
                  color: 'var(--color-primary)',
                }}
              >
                {item.title}
              </h1>

              {item.sku && (
                <p
                  style={{
                    margin: '0 0 1rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  SKU: <strong>{item.sku}</strong>
                </p>
              )}

              <div
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: 'var(--color-primary)',
                  marginBottom: '1rem',
                }}
              >
                {formatPrice(item.price)}
                {item.unit && (
                  <span
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    {' '}
                    / {item.unit}
                  </span>
                )}
              </div>

              <p style={{ margin: '0 0 1rem', fontWeight: 500 }}>
                {item.summary}
              </p>

              <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                {item.description}
              </p>

              {item.tags.length > 0 && (
                <div className="tag-list" aria-label="Record tags">
                  {item.tags.map((tag) => (
                    <span key={tag} className="tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <dl className="detail-specs">
                <div>
                  <dt className="detail-spec__label">Stock Quantity</dt>
                  <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                    {item.stockQty}
                  </dd>
                </div>
                <div>
                  <dt className="detail-spec__label">Location</dt>
                  <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                    <MapPin
                      size={13}
                      aria-hidden="true"
                      style={{ verticalAlign: '-2px', marginRight: '4px' }}
                    />
                    {item.location || 'Not specified'}
                  </dd>
                </div>
                <div>
                  <dt className="detail-spec__label">Created By</dt>
                  <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                    {item.ownerName || item.ownerEmail || 'Authenticated user'}
                  </dd>
                </div>
                <div>
                  <dt className="detail-spec__label">Last Updated</dt>
                  <dd className="detail-spec__value" style={{ marginLeft: 0 }}>
                    {formatDate(item.updatedAt || item.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="page-header__actions">
                <Link to="/catalog" className="btn btn--secondary">
                  <ArrowLeft size={16} aria-hidden="true" />
                  Back
                </Link>

                {isOwner ? (
                  <>
                    <Link
                      to={`/manage/${item.id}`}
                      className="btn btn--primary"
                    >
                      <Edit3 size={16} aria-hidden="true" />
                      Edit Record
                    </Link>
                    <button
                      type="button"
                      className="btn btn--danger"
                      onClick={() => setConfirmOpen(true)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Delete
                    </button>
                  </>
                ) : (
                  <span
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--color-text-muted)',
                      alignSelf: 'center',
                    }}
                  >
                    {isAuthenticated
                      ? 'Only the record owner can edit or delete this item.'
                      : 'Sign in as the record owner to edit or delete.'}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {confirmOpen && item && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          aria-describedby="delete-modal-desc"
        >
          <div className="card modal-card">
            <h2
              id="delete-modal-title"
              style={{ margin: '0 0 0.5rem', color: 'var(--color-danger)' }}
            >
              Delete record?
            </h2>
            <p
              id="delete-modal-desc"
              style={{ margin: '0 0 1.25rem', color: 'var(--color-text-muted)' }}
            >
              Are you sure you want to permanently delete{' '}
              <strong>{item.title}</strong>? This action cannot be undone.
            </p>
            <div className="page-header__actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setConfirmOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
