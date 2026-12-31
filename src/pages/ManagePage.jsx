import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import {
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  createItem,
  getItemById,
  updateItem,
} from '../firebase/dbService';
import { useAuth } from '../context/AuthContext';
import StatusBanner from '../components/StatusBanner';

const INITIAL_FORM = {
  title: '',
  sku: '',
  category: ITEM_CATEGORIES[0],
  status: 'Active',
  price: '',
  unit: 'unit',
  stockQty: '0',
  location: '',
  summary: '',
  description: '',
  imageUrl: '',
  tagsInput: '',
};

function validateForm(values) {
  const errors = {};

  if (!values.title.trim() || values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (values.sku.trim().length > 40) {
    errors.sku = 'SKU must be 40 characters or fewer.';
  }

  if (!ITEM_CATEGORIES.includes(values.category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!ITEM_STATUSES.includes(values.status)) {
    errors.status = 'Please choose a valid status.';
  }

  const priceNum = Number(values.price);
  if (values.price === '' || !Number.isFinite(priceNum) || priceNum < 0) {
    errors.price = 'Price must be a valid non-negative number.';
  }

  if (values.stockQty !== '') {
    const qty = Number(values.stockQty);
    if (!Number.isFinite(qty) || qty < 0 || !Number.isInteger(qty)) {
      errors.stockQty = 'Stock quantity must be a whole number of 0 or more.';
    }
  }

  if (!values.summary.trim() || values.summary.trim().length < 10) {
    errors.summary = 'Short summary must be at least 10 characters.';
  } else if (values.summary.trim().length > 280) {
    errors.summary = 'Short summary must be 280 characters or fewer.';
  }

  if (!values.description.trim() || values.description.trim().length < 10) {
    errors.description = 'Full description must be at least 10 characters.';
  } else if (values.description.trim().length > 4000) {
    errors.description = 'Full description must be 4,000 characters or fewer.';
  }

  if (values.imageUrl.trim()) {
    try {
      const parsed = new URL(values.imageUrl.trim());
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        errors.imageUrl = 'Image URL must start with http:// or https://.';
      }
    } catch {
      errors.imageUrl = 'Please enter a valid URL or leave blank.';
    }
  }

  return errors;
}

export default function ManagePage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user, isFirebaseConfigured, firebaseConfigError } = useAuth();

  const [values, setValues] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loadingRecord, setLoadingRecord] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState('');
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setValues(INITIAL_FORM);
      setErrors({});
      setUnauthorized(false);
      setLoadingRecord(false);
      return;
    }

    let active = true;

    async function loadExisting() {
      if (!isFirebaseConfigured) {
        setLoadingRecord(false);
        setPageError(firebaseConfigError || 'Firebase is not configured.');
        return;
      }

      setLoadingRecord(true);
      setPageError('');
      try {
        const record = await getItemById(id);
        if (!active) return;

        if (!record) {
          setPageError('The requested Masco record could not be found.');
          return;
        }

        if (record.ownerId !== user?.uid) {
          setUnauthorized(true);
          return;
        }

        setValues({
          title: record.title,
          sku: record.sku,
          category: record.category,
          status: record.status,
          price: String(record.price),
          unit: record.unit || 'unit',
          stockQty: String(record.stockQty ?? 0),
          location: record.location,
          summary: record.summary,
          description: record.description,
          imageUrl: record.imageUrl,
          tagsInput: record.tags.join(', '),
        });
      } catch (err) {
        if (!active) return;
        setPageError(err?.message || 'Unable to load record for editing.');
      } finally {
        if (active) setLoadingRecord(false);
      }
    }

    loadExisting();
    return () => {
      active = false;
    };
  }, [id, isEditing, user, isFirebaseConfigured, firebaseConfigError]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPageError('');

    if (!isFirebaseConfigured) {
      setPageError(firebaseConfigError || 'Firebase is not configured.');
      return;
    }

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setPageError('Please fix the highlighted validation errors before saving.');
      return;
    }

    const tags = values.tagsInput
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      ...values,
      tags,
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateItem(id, payload);
        navigate(`/catalog/${id}`, {
          replace: true,
          state: {
            banner: {
              variant: 'success',
              title: 'Record updated',
              message: `"${values.title.trim()}" has been saved.`,
            },
          },
        });
      } else {
        const newId = await createItem(payload, user);
        navigate(`/catalog/${newId}`, {
          replace: true,
          state: {
            banner: {
              variant: 'success',
              title: 'Record created',
              message: `"${values.title.trim()}" was added to the Masco catalog.`,
            },
          },
        });
      }
    } catch (err) {
      setPageError(
        err?.message ||
          'Failed to save record. Confirm you are signed in and Firestore rules permit this action.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRecord) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading record editor&hellip;</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: '860px' }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link to="/catalog">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">
            {isEditing ? 'Edit Record' : 'Create Record'}
          </span>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-header__title">
              {isEditing ? 'Edit Masco Record' : 'Create Masco Record'}
            </h1>
            <p className="page-header__subtitle">
              {isEditing
                ? 'Update product specifications and save changes to Cloud Firestore.'
                : 'Add a new product, fixture, or field service to the live Masco catalog.'}
            </p>
          </div>
          <Link to="/catalog" className="btn btn--secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Catalog
          </Link>
        </div>

        {!isFirebaseConfigured && (
          <StatusBanner
            variant="warning"
            title="Environment configuration needed"
            message={firebaseConfigError}
          />
        )}

        {unauthorized ? (
          <StatusBanner
            variant="error"
            title="Permission denied"
            message="You can only edit Masco records that belong to your account."
          >
            <div style={{ marginTop: '0.75rem' }}>
              <Link to={`/catalog/${id}`} className="btn btn--secondary btn--sm">
                Return to Record
              </Link>
            </div>
          </StatusBanner>
        ) : (
          <div className="card" style={{ padding: '1.5rem' }}>
            {pageError && (
              <StatusBanner
                variant="error"
                title="Unable to save"
                message={pageError}
                onDismiss={() => setPageError('')}
              />
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid form-grid--2">
                <div className="form-field">
                  <label htmlFor="title" className="form-field__label">
                    Title <span className="form-field__required">*</span>
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    className="form-control"
                    value={values.title}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? 'title-error' : undefined}
                    placeholder="e.g., HydroSense Smart Mixing Valve"
                    required
                  />
                  {errors.title && (
                    <span id="title-error" className="form-field__error">
                      {errors.title}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="sku" className="form-field__label">
                    SKU
                  </label>
                  <input
                    id="sku"
                    name="sku"
                    type="text"
                    className="form-control"
                    value={values.sku}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.sku)}
                    aria-describedby={errors.sku ? 'sku-error' : undefined}
                    placeholder="e.g., MSC-1042"
                  />
                  {errors.sku && (
                    <span id="sku-error" className="form-field__error">
                      {errors.sku}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="category" className="form-field__label">
                    Category <span className="form-field__required">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    className="form-control"
                    value={values.category}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.category)}
                  >
                    {ITEM_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <span className="form-field__error">{errors.category}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="status" className="form-field__label">
                    Status <span className="form-field__required">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="form-control"
                    value={values.status}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.status)}
                  >
                    {ITEM_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  {errors.status && (
                    <span className="form-field__error">{errors.status}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="price" className="form-field__label">
                    Price (GBP) <span className="form-field__required">*</span>
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    value={values.price}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={errors.price ? 'price-error' : undefined}
                    placeholder="0.00"
                    required
                  />
                  {errors.price && (
                    <span id="price-error" className="form-field__error">
                      {errors.price}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="unit" className="form-field__label">
                    Unit
                  </label>
                  <input
                    id="unit"
                    name="unit"
                    type="text"
                    className="form-control"
                    value={values.unit}
                    onChange={handleChange}
                    placeholder="unit, set, pallet, visit"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="stockQty" className="form-field__label">
                    Stock Quantity
                  </label>
                  <input
                    id="stockQty"
                    name="stockQty"
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    value={values.stockQty}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.stockQty)}
                    aria-describedby={errors.stockQty ? 'stock-error' : undefined}
                  />
                  {errors.stockQty && (
                    <span id="stock-error" className="form-field__error">
                      {errors.stockQty}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="location" className="form-field__label">
                    Warehouse / Region
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    className="form-control"
                    value={values.location}
                    onChange={handleChange}
                    placeholder="e.g., London Distribution Hub"
                  />
                </div>
              </div>

              <div className="form-field" style={{ marginTop: '1rem' }}>
                <label htmlFor="summary" className="form-field__label">
                  Short Summary <span className="form-field__required">*</span>
                </label>
                <input
                  id="summary"
                  name="summary"
                  type="text"
                  className="form-control"
                  value={values.summary}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.summary)}
                  aria-describedby={errors.summary ? 'summary-error' : 'summary-hint'}
                  placeholder="Concise one-line overview displayed on catalog cards"
                  required
                />
                {errors.summary ? (
                  <span id="summary-error" className="form-field__error">
                    {errors.summary}
                  </span>
                ) : (
                  <span id="summary-hint" className="form-field__hint">
                    10 to 280 characters.
                  </span>
                )}
              </div>

              <div className="form-field" style={{ marginTop: '1rem' }}>
                <label htmlFor="description" className="form-field__label">
                  Full Description <span className="form-field__required">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  value={values.description}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? 'description-error' : undefined
                  }
                  placeholder="Detailed technical specifications, standards compliance, and installation notes…"
                  required
                />
                {errors.description && (
                  <span id="description-error" className="form-field__error">
                    {errors.description}
                  </span>
                )}
              </div>

              <div
                className="form-grid form-grid--2"
                style={{ marginTop: '1rem' }}
              >
                <div className="form-field">
                  <label htmlFor="imageUrl" className="form-field__label">
                    Image URL (optional)
                  </label>
                  <input
                    id="imageUrl"
                    name="imageUrl"
                    type="url"
                    className="form-control"
                    value={values.imageUrl}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.imageUrl)}
                    aria-describedby={errors.imageUrl ? 'image-error' : undefined}
                    placeholder="https://example.com/product-image.jpg"
                  />
                  {errors.imageUrl && (
                    <span id="image-error" className="form-field__error">
                      {errors.imageUrl}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="tagsInput" className="form-field__label">
                    Tags (comma-separated)
                  </label>
                  <input
                    id="tagsInput"
                    name="tagsInput"
                    type="text"
                    className="form-control"
                    value={values.tagsInput}
                    onChange={handleChange}
                    placeholder="smart-water, commercial, eco-rated"
                  />
                </div>
              </div>

              <div className="form-actions">
                <Link
                  to={isEditing ? `/catalog/${id}` : '/catalog'}
                  className="btn btn--secondary"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={submitting || !isFirebaseConfigured}
                >
                  <Save size={16} aria-hidden="true" />
                  {submitting
                    ? 'Saving…'
                    : isEditing
                    ? 'Save Changes'
                    : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
