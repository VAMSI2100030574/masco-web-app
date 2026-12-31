import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DatabaseZap, PackageOpen, PlusCircle, RotateCcw } from 'lucide-react';
import {
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  listItems,
  seedSampleItems,
} from '../firebase/dbService';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import StatusBanner from '../components/StatusBanner';

function SkeletonGrid() {
  return (
    <div className="items-grid" aria-busy="true" aria-label="Loading catalog">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="card skeleton-card">
          <div className="skeleton-box" style={{ height: '140px' }} />
          <div className="skeleton-box" style={{ height: '18px', width: '45%' }} />
          <div className="skeleton-box" style={{ height: '24px', width: '80%' }} />
          <div className="skeleton-box" style={{ height: '42px', width: '100%' }} />
          <div className="skeleton-box" style={{ height: '22px', width: '55%' }} />
        </div>
      ))}
    </div>
  );
}

export default function CatalogPage() {
  const { user, isAuthenticated, isFirebaseConfigured, firebaseConfigError } =
    useAuth();
  const location = useLocation();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState(location.state?.banner || null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [onlyMine, setOnlyMine] = useState(false);

  const fetchItems = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      setError(firebaseConfigError || 'Firebase is not configured.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await listItems();
      setItems(data);
    } catch (err) {
      setError(
        err?.message ||
          'Unable to load Masco records from Cloud Firestore. Check your connection and Firestore rules.'
      );
    } finally {
      setLoading(false);
    }
  }, [isFirebaseConfigured, firebaseConfigError]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSeedSamples = async () => {
    if (!isAuthenticated || !user) return;
    setSeeding(true);
    setError('');
    try {
      const count = await seedSampleItems(user);
      setBanner({
        variant: 'success',
        title: 'Sample records added',
        message: `Loaded ${count} demo Masco records assigned to your account.`,
      });
      await fetchItems();
    } catch (err) {
      setError(err?.message || 'Could not seed sample records.');
    } finally {
      setSeeding(false);
    }
  };

  const filteredItems = useMemo(() => {
    const queryText = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesOwner = !onlyMine || (user && item.ownerId === user.uid);
      const matchesQuery =
        !queryText ||
        item.title.toLowerCase().includes(queryText) ||
        item.summary.toLowerCase().includes(queryText) ||
        item.sku.toLowerCase().includes(queryText) ||
        item.location.toLowerCase().includes(queryText) ||
        item.tags.some((tag) => tag.toLowerCase().includes(queryText));

      return matchesCategory && matchesStatus && matchesOwner && matchesQuery;
    });
  }, [items, searchTerm, categoryFilter, statusFilter, onlyMine, user]);

  const hasFilters =
    searchTerm.trim() !== '' ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All' ||
    onlyMine;

  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setStatusFilter('All');
    setOnlyMine(false);
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-header__title">Masco Catalog</h1>
            <p className="page-header__subtitle">
              Search, filter, and inspect live product and service records from
              Cloud Firestore.
            </p>
          </div>

          <div className="page-header__actions">
            {isAuthenticated && isFirebaseConfigured && items.length === 0 && !loading && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleSeedSamples}
                disabled={seeding}
              >
                <DatabaseZap size={16} aria-hidden="true" />
                {seeding ? 'Loading samples…' : 'Load Demo Data'}
              </button>
            )}
            <Link to="/manage" className="btn btn--primary">
              <PlusCircle size={16} aria-hidden="true" />
              Add Record
            </Link>
          </div>
        </div>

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
            title="Catalog Error"
            message={error}
            onDismiss={() => setError('')}
          />
        )}

        <form
          className="card toolbar"
          role="search"
          aria-label="Filter Masco records"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="form-field">
            <label htmlFor="catalog-search" className="form-field__label">
              Search records
            </label>
            <input
              id="catalog-search"
              type="search"
              className="form-control"
              placeholder="Search by title, SKU, location, or tag…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="catalog-category" className="form-field__label">
              Category
            </label>
            <select
              id="catalog-category"
              className="form-control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All categories</option>
              {ITEM_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="catalog-status" className="form-field__label">
              Status
            </label>
            <select
              id="catalog-status"
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              {ITEM_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {hasFilters && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={resetFilters}
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          {isAuthenticated && (
            <div style={{ gridColumn: '1 / -1' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={onlyMine}
                  onChange={(e) => setOnlyMine(e.target.checked)}
                />
                Show only records I created
              </label>
            </div>
          )}
        </form>

        {!loading && isFirebaseConfigured && (
          <p
            style={{
              margin: '0 0 1rem',
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
            }}
            aria-live="polite"
          >
            Showing <strong>{filteredItems.length}</strong> of{' '}
            <strong>{items.length}</strong> record
            {items.length === 1 ? '' : 's'}
          </p>
        )}

        {loading ? (
          <SkeletonGrid />
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            <PackageOpen
              className="empty-state__icon"
              size={44}
              aria-hidden="true"
            />
            <h2 className="empty-state__title">
              {items.length === 0
                ? 'No Masco records yet'
                : 'No records match your filters'}
            </h2>
            <p className="empty-state__text">
              {items.length === 0
                ? isAuthenticated
                  ? 'Add your first record manually or load the 5 sample Masco demo items to test search, detail views, and editing.'
                  : 'Sign in to create new Masco catalog records or load sample demo items.'
                : 'Try adjusting your search keywords, category, or status filters.'}
            </p>
            <div
              className="page-header__actions"
              style={{ justifyContent: 'center' }}
            >
              {hasFilters ? (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              ) : isAuthenticated && isFirebaseConfigured ? (
                <>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={handleSeedSamples}
                    disabled={seeding}
                  >
                    <DatabaseZap size={16} aria-hidden="true" />
                    {seeding ? 'Loading samples…' : 'Load Demo Data'}
                  </button>
                  <Link to="/manage" className="btn btn--primary">
                    <PlusCircle size={16} aria-hidden="true" />
                    Create First Record
                  </Link>
                </>
              ) : (
                <Link to="/auth" className="btn btn--primary">
                  Sign in to add records
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="items-grid">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                isOwner={Boolean(user && item.ownerId === user.uid)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
