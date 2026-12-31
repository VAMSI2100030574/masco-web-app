import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';

function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '£0.00';
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(amount);
}

function statusBadgeClass(status) {
  switch (status) {
    case 'Active':
      return 'badge--active';
    case 'Draft':
      return 'badge--draft';
    case 'Discontinued':
      return 'badge--discontinued';
    default:
      return 'badge--category';
  }
}

export default function ItemCard({ item, isOwner = false }) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imageError;

  return (
    <article className="card item-card">
      <div className="item-card__media">
        {showImage ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="item-card__img"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="item-card__placeholder" aria-hidden="true">
            <Package size={36} />
            <span>{item.category}</span>
          </div>
        )}
      </div>

      <div className="item-card__body">
        <div className="item-card__meta">
          <span className="badge badge--category">{item.category}</span>
          <span className={`badge ${statusBadgeClass(item.status)}`}>
            {item.status}
          </span>
          {isOwner && <span className="badge badge--owner">Your record</span>}
        </div>

        <div>
          <h2 className="item-card__title">
            <Link to={`/catalog/${item.id}`}>{item.title}</Link>
          </h2>
          {item.sku && <div className="item-card__sku">SKU: {item.sku}</div>}
        </div>

        <p className="item-card__summary">{item.summary}</p>

        <div className="item-card__footer">
          <div>
            <span className="item-card__price">{formatPrice(item.price)}</span>
            {item.unit && (
              <span className="item-card__unit"> / {item.unit}</span>
            )}
          </div>

          <Link
            to={`/catalog/${item.id}`}
            className="btn btn--ghost btn--sm"
            aria-label={`View details for ${item.title}`}
          >
            Details
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
