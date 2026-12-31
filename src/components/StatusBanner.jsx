import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const iconMap = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

export default function StatusBanner({
  variant = 'info',
  title,
  message,
  onDismiss,
  children,
}) {
  if (!message && !children) return null;

  const Icon = iconMap[variant] || Info;
  const role = variant === 'error' ? 'alert' : 'status';

  return (
    <div
      className={`banner banner--${variant}`}
      role={role}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
    >
      <Icon className="banner__icon" size={20} aria-hidden="true" />
      <div className="banner__body">
        {title && <div className="banner__title">{title}</div>}
        {message && <div>{message}</div>}
        {children}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="banner__close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
